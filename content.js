chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.action === "capture-area") {
      activateSelection();
    }
  });
  
  function activateSelection() {
    const overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = 0;
    overlay.style.left = 0;
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.background = "rgba(0,0,0,0.3)";
    overlay.style.cursor = "crosshair";
    overlay.style.zIndex = 999999;
    document.body.appendChild(overlay);
  
    let startX, startY, selectionBox;
  
    overlay.addEventListener("mousedown", (e) => {
      startX = e.clientX;
      startY = e.clientY;
  
      selectionBox = document.createElement("div");
      selectionBox.style.position = "fixed";
      selectionBox.style.border = "2px dashed #fff";
      selectionBox.style.background = "rgba(255,255,255,0.2)";
      selectionBox.style.left = `${startX}px`;
      selectionBox.style.top = `${startY}px`;
      selectionBox.style.zIndex = 1000000;
      document.body.appendChild(selectionBox);
  
      function onMouseMove(e) {
        const width = Math.abs(e.clientX - startX);
        const height = Math.abs(e.clientY - startY);
        selectionBox.style.width = width + "px";
        selectionBox.style.height = height + "px";
        selectionBox.style.left = Math.min(e.clientX, startX) + "px";
        selectionBox.style.top = Math.min(e.clientY, startY) + "px";
      }
  
      function onMouseUp(e) {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
        overlay.remove();
  
        const width = Math.abs(e.clientX - startX);
        const height = Math.abs(e.clientY - startY);
        const rect = {
          x: Math.min(e.clientX, startX),
          y: Math.min(e.clientY, startY),
          width,
          height
        };
  
        captureSelectedArea(rect);
        selectionBox.remove();
      }
  
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    });
  }
  
  function captureSelectedArea(rect) {
    chrome.runtime.sendMessage({ action: "capture-fullscreen" }, (response) => {
      const img = new Image();
      img.src = response.dataUrl;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = rect.width;
        canvas.height = rect.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height, 0, 0, rect.width, rect.height);
        const croppedDataUrl = canvas.toDataURL("image/png");
  
        const name = prompt("Enter a name for your cropped screenshot:", "cropped");
        if (!name) return alert("Screenshot canceled.");
  
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const filename = `${name}_${timestamp}.png`;
  
        chrome.storage.local.set({ [filename]: { dataUrl: croppedDataUrl, url: window.location.href, timestamp } }, () => {
          alert("Cropped screenshot saved!");
        });
  
        chrome.downloads.download({ url: croppedDataUrl, filename: filename });
      };
    });
  }
  