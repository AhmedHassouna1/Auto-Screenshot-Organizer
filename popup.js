document.addEventListener("DOMContentLoaded", () => {
    const takeBtn = document.getElementById("take-screenshot");
    const captureBtn = document.getElementById("capture-area");
    const searchBtn = document.getElementById("search-screenshots");
    const searchContainer = document.getElementById("search-container");
    const searchInput = document.getElementById("search-input");
    const searchResults = document.getElementById("search-results");
  
    // دالة لحفظ الصورة مع اسم يحدده المستخدم
    function saveScreenshot(dataUrl, defaultName, url) {
      const name = prompt("Enter a name for your screenshot:", defaultName);
      if (!name) return alert("Screenshot canceled.");
  
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `${name}_${timestamp}.png`;
  
      chrome.storage.local.set({ [filename]: { dataUrl, url, timestamp } }, () => {
        console.log("Screenshot saved locally:", filename);
        alert("Screenshot saved!");
      });
  
      chrome.downloads.download({ url: dataUrl, filename: filename });
    }
  
    // زر Take Screenshot
    takeBtn.addEventListener("click", () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];
        chrome.tabs.captureVisibleTab(tab.windowId, { format: "png" }, (dataUrl) => {
          if (chrome.runtime.lastError) {
            alert("Error: " + chrome.runtime.lastError.message);
            return;
          }
          const defaultName = "screenshot";
          saveScreenshot(dataUrl, defaultName, tab.url);
        });
      });
    });
  
    // زر Capture Area (اختيار جزء من الشاشة) مع التأكد من وجود content.js
    captureBtn.addEventListener("click", () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tabId = tabs[0].id;
  
        // تحميل content.js أولاً للتأكد من أنه موجود على الصفحة
        chrome.scripting.executeScript(
          { target: { tabId: tabId }, files: ["content.js"] },
          () => {
            // بعد تحميل content.js، أرسل رسالة لتفعيل وضع capture area
            chrome.tabs.sendMessage(tabId, { action: "capture-area" }, (response) => {
              if (chrome.runtime.lastError) {
                alert("Cannot capture area on this page. Please try a normal website.");
              }
            });
          }
        );
      });
    });
  
    // زر البحث
    searchBtn.addEventListener("click", () => {
      searchContainer.classList.toggle("hidden");
    });
  
    // البحث في الصور
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.toLowerCase();
      searchResults.innerHTML = "";
  
      chrome.storage.local.get(null, (items) => {
        const entries = Object.entries(items);
        const filtered = entries.filter(([key, value]) => {
          return value.url.toLowerCase().includes(query) ||
                 key.toLowerCase().includes(query);
        });
  
        filtered.forEach(([key, value]) => {
          const div = document.createElement("div");
          div.className = "search-item";
          div.innerHTML = `
            <img src="${value.dataUrl}" width="100" />
            <div>
              <p>${key}</p>
              <p>${value.url}</p>
              <p>${new Date(value.timestamp).toLocaleString()}</p>
            </div>
          `;
          searchResults.appendChild(div);
        });
  
        if (filtered.length === 0) {
          searchResults.innerHTML = "<p>No screenshots found</p>";
        }
      });
    });
  });
  