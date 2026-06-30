document.addEventListener('DOMContentLoaded', () => {
  const btnOpenStudio = document.getElementById('btnOpenStudio');

  btnOpenStudio.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) return;
      
      chrome.tabs.create({ url: `preview.html?tabId=${tab.id}` });
    } catch (err) {
      console.error(err);
    }
  });
});
