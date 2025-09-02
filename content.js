// content.js
// Sends current URL to background.js

const currentUrl = window.location.href;

chrome.runtime.sendMessage({
  action: "checkUrlOnLoad",
  url: currentUrl
});
