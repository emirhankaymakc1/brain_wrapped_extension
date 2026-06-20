// Background service worker for Browser History Intelligence AI
chrome.runtime.onInstalled.addListener(() => {
  console.log('Browser History Intelligence AI installed')
})

chrome.action.onClicked.addListener(() => {
  chrome.action.openPopup()
})
