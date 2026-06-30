document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const targetTabId = parseInt(urlParams.get('tabId'));
  
  const loadingOverlay = document.getElementById('loadingOverlay');
  const pdfFrame = document.getElementById('pdfFrame');
  const errorMsg = document.getElementById('errorMsg');
  
  const btnPreviewPDF = document.getElementById('btnPreviewPDF');
  const btnDownloadHTML = document.getElementById('btnDownloadHTML');
  const btnDownload = document.getElementById('btnDownload');

  let currentBlobUrl = null;

  if (!targetTabId) {
    showError("Invalid tab ID. Please close this tab and try again from the extension.");
    return;
  }

  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
    loadingOverlay.classList.add('hidden');
    setButtonsEnabled(true);
  }

  function showLoading(msg) {
    errorMsg.style.display = 'none';
    loadingOverlay.querySelector('h2').textContent = msg || 'Generating Preview…';
    loadingOverlay.classList.remove('hidden');
    pdfFrame.classList.remove('visible');
    setButtonsEnabled(false);
  }

  function setButtonsEnabled(enabled) {
    btnPreviewPDF.disabled = !enabled;
    btnDownloadHTML.disabled = !enabled;
    btnDownload.disabled = !enabled || !currentBlobUrl;
  }

  function loadPDF(mode) {
    showLoading('Generating Preview…');
    
    // Revoke previous blob URL to free memory
    if (currentBlobUrl) {
      URL.revokeObjectURL(currentBlobUrl);
      currentBlobUrl = null;
    }

    chrome.runtime.sendMessage({ action: 'generatePDF', tabId: targetTabId, mode: mode }, (response) => {
      
      if (chrome.runtime.lastError) {
        showError('Extension error: ' + chrome.runtime.lastError.message);
        return;
      }

      if (response && response.success && response.data) {
        try {
          const binary = atob(response.data);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: 'application/pdf' });
          currentBlobUrl = URL.createObjectURL(blob);
          
          pdfFrame.src = currentBlobUrl;
          pdfFrame.classList.add('visible');
          loadingOverlay.classList.add('hidden');
          setButtonsEnabled(true);
        } catch (e) {
          showError('Failed to render PDF: ' + e.message);
        }
      } else {
        showError(response && response.error ? response.error : 'Failed to retrieve PDF data from page.');
      }
    });
  }

  function downloadHTML() {
    showLoading('Generating HTML…');
    chrome.runtime.sendMessage({ action: 'getHTML', tabId: targetTabId }, (response) => {
      if (chrome.runtime.lastError) {
        showError('Extension error: ' + chrome.runtime.lastError.message);
        return;
      }
      if (response && response.success && response.data) {
        const htmlContent = "<!DOCTYPE html>\\n" + response.data;
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Web2HTML_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        loadingOverlay.classList.add('hidden');
        if (currentBlobUrl) {
          pdfFrame.classList.add('visible');
        }
        setButtonsEnabled(true);
      } else {
        showError(response && response.error ? response.error : 'Failed to retrieve HTML data.');
      }
    });
  }

  btnPreviewPDF.addEventListener('click', () => {
    loadPDF('screen');
  });

  btnDownloadHTML.addEventListener('click', () => {
    downloadHTML();
  });

  btnDownload.addEventListener('click', () => {
    if (!currentBlobUrl) return;
    const a = document.createElement('a');
    a.href = currentBlobUrl;
    a.download = `Web2PDF_${new Date().toISOString().slice(0,19).replace(/:/g,'-')}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  // Initial load using PDF
  loadPDF('screen');
});
