chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'generatePDF') {
    const tabId = request.tabId;
    const mode = request.mode || 'print'; // 'screen' or 'print'
    const target = { tabId: tabId };

    // Attach debugger to the tab
    chrome.debugger.attach(target, '1.3', () => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
        return;
      }

      // Enable the Page domain
      chrome.debugger.sendCommand(target, 'Page.enable', {}, () => {
        if (chrome.runtime.lastError) {
          chrome.debugger.detach(target);
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
          return;
        }

        // Force a 1440px wide desktop viewport so sites render in full desktop layout
        const metrics = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };

        chrome.debugger.sendCommand(target, 'Emulation.setDeviceMetricsOverride', metrics, () => {

          // Emulate the requested media type (screen or print)
          chrome.debugger.sendCommand(target, 'Emulation.setEmulatedMedia', { media: mode }, () => {
            if (chrome.runtime.lastError) {
              chrome.debugger.detach(target);
              sendResponse({ success: false, error: chrome.runtime.lastError.message });
              return;
            }

            // Measure the full scroll height of the page in pixels
            chrome.debugger.sendCommand(target, 'Runtime.evaluate', {
              expression: 'Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)',
              returnByValue: true
            }, (evalResult) => {

              let scrollHeightPx = 900; // fallback
              if (evalResult && evalResult.result && evalResult.result.value) {
                scrollHeightPx = evalResult.result.value;
              }

              // Convert px to inches at 96 DPI
              // paperWidth = 1440px / 96 = 15in
              // paperHeight = full page height so there are NO page breaks
              const paperWidthIn  = 15;                              // 1440px wide
              const paperHeightIn = Math.ceil(scrollHeightPx / 96); // exact page height

              // Inject a CSS rule that forces a single-page @page size
              const injectJS = `
                (() => {
                  const s = document.createElement('style');
                  s.id = '__web2pdf__';
                  s.textContent = '@page { size: ${paperWidthIn}in ${paperHeightIn}in !important; margin: 0 !important; } body { -webkit-print-color-adjust: exact !important; }';
                  (document.head || document.documentElement).appendChild(s);
                })()
              `;

              chrome.debugger.sendCommand(target, 'Runtime.evaluate', { expression: injectJS }, () => {

                // Generate a single-page PDF with no page breaks
                chrome.debugger.sendCommand(target, 'Page.printToPDF', {
                  landscape:            false,
                  displayHeaderFooter:  false,
                  printBackground:      true,
                  preferCSSPageSize:    true,   // honour our injected @page size
                  paperWidth:           paperWidthIn,
                  paperHeight:          paperHeightIn,
                  marginTop:    0,
                  marginBottom: 0,
                  marginLeft:   0,
                  marginRight:  0
                }, (result) => {

                  // Remove injected style
                  chrome.debugger.sendCommand(target, 'Runtime.evaluate', {
                    expression: '(() => { const s = document.getElementById("__web2pdf__"); if(s) s.remove(); })()'
                  }, () => {

                    // Detach debugger
                    chrome.debugger.detach(target);

                    if (chrome.runtime.lastError) {
                      sendResponse({ success: false, error: chrome.runtime.lastError.message });
                      return;
                    }

                    if (result && result.data) {
                      sendResponse({ success: true, data: result.data });
                    } else {
                      sendResponse({ success: false, error: 'PDF generation failed – no data returned.' });
                    }
                  });
                });
              });
            });
          });
        });
      });
    });

    // Keep the message channel open for the async response
    return true;
  } else if (request.action === 'getHTML') {
    const tabId = request.tabId;
    const target = { tabId: tabId };

    chrome.debugger.attach(target, '1.3', () => {
      if (chrome.runtime.lastError) {
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
        return;
      }
      
      chrome.debugger.sendCommand(target, 'Runtime.evaluate', {
        expression: 'document.documentElement.outerHTML',
        returnByValue: true
      }, (result) => {
        chrome.debugger.detach(target);
        if (chrome.runtime.lastError) {
          sendResponse({ success: false, error: chrome.runtime.lastError.message });
          return;
        }
        if (result && result.result && result.result.value) {
          sendResponse({ success: true, data: result.result.value });
        } else {
          sendResponse({ success: false, error: 'Failed to retrieve HTML.' });
        }
      });
    });
    
    return true;
  }
});
