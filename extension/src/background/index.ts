// Service worker — runs in background (no DOM access)
// Handles badge text update when credits change

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeBackgroundColor({ color: '#7C3AED' })
})

// Listen for messages from content scripts to update badge
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'UPDATE_CREDITS' && typeof msg.credits === 'number') {
    const label = msg.credits > 999 ? '999+' : String(msg.credits)
    chrome.action.setBadgeText({ text: label })
  }
})

export {}
