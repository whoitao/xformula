// Runs on the XFormula site. There is no programmatic way for a web page to
// detect an unpacked extension, so the extension announces itself: it stamps the
// installed version onto <html> and fires an event the download page listens for.
declare const chrome: { runtime: { getManifest: () => { version: string } } };

const version = chrome.runtime.getManifest().version;
document.documentElement.dataset.xformulaExt = version;
window.dispatchEvent(new Event('xformula-extension-ready'));
