// utils.js

// اقتراح اسم تلقائي للصور بناءً على URL ووقت الالتقاط
export function generateFilename(url) {
    const domain = new URL(url).hostname.replace(/\./g, "_");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    return `screenshot_${domain}_${timestamp}.png`;
  }
  
  // دوال لاحقة لتصنيف الصور (tags, OCR, AI)
  export function createTags(dataUrl) {
    // placeholder: لاحقًا يمكن إضافة Tesseract.js أو AI للتعرف على النصوص والمحتوى
    return ["auto-generated"];
  }
  