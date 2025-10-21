chrome.commands.onCommand.addListener((command) => {
    if (command === "take-screenshot") {
      chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
        const tab = tabs[0];
        chrome.tabs.captureVisibleTab(tab.windowId, {format: "png"}, (dataUrl) => {
          if (dataUrl) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
            const filename = `screenshot_${timestamp}.png`;
            chrome.storage.local.set({[filename]: {dataUrl, url: tab.url, timestamp}});
            chrome.downloads.download({url: dataUrl, filename: filename});
          }
        });
      });
    } else if (command === "search-screenshots") {
      chrome.action.openPopup(); // يفتح الـ popup للبحث
    }
  });
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "capture-fullscreen") {
      chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: "png" }, (dataUrl) => {
        sendResponse({ dataUrl });
      });
      return true; // لإشارة أنه سيتم الرد لاحقاً بشكل async
    }
  });
  