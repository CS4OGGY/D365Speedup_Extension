// background.js — MV3 service worker
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false }).catch(e =>
  console.warn("[D365SpeedUp]", e.message)
);

// Persist the set of tab IDs where the user explicitly opened the sidebar.
// storage.session survives service worker restarts within the same browser session.
async function getOpenTabs() {
  const data = await chrome.storage.session.get("sidebarTabs");
  return new Set(data.sidebarTabs || []);
}

async function saveOpenTabs(set) {
  await chrome.storage.session.set({ sidebarTabs: [...set] });
}

async function applyModeForTab(tabId) {
  const { preferSidebar } = await chrome.storage.local.get("preferSidebar");
  const openTabs = await getOpenTabs();

  if (preferSidebar === false) {
    // Popup mode
    chrome.action.setPopup({ tabId, popup: "speedup.html" }).catch(() => {});
    chrome.sidePanel.setOptions({ tabId, enabled: false }).catch(() => {});
  } else {
    // Sidebar mode — only enable for tabs the user explicitly opened it on
    chrome.action.setPopup({ tabId, popup: "" }).catch(() => {});
    chrome.sidePanel.setOptions({
      tabId,
      path: "speedup.html?mode=sidebar",
      enabled: openTabs.has(tabId),
    }).catch(() => {});
  }
}

// Re-apply mode after tab navigation
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== "complete") return;
  applyModeForTab(tabId);
});

// Re-apply mode when switching tabs
chrome.tabs.onActivated.addListener(({ tabId }) => {
  applyModeForTab(tabId);
});

// Clean up when a tab is closed
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const openTabs = await getOpenTabs();
  if (openTabs.has(tabId)) {
    openTabs.delete(tabId);
    await saveOpenTabs(openTabs);
  }
});

// User clicked the extension icon — open sidebar for this tab only
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  // Enable and open immediately — must happen synchronously within the user gesture
  chrome.sidePanel.setOptions({ tabId: tab.id, path: "speedup.html?mode=sidebar", enabled: true }).catch(() => {});
  chrome.sidePanel.open({ tabId: tab.id }).catch(() => {});
  // Persist the tab ID so applyModeForTab keeps it enabled on future switches
  const openTabs = await getOpenTabs();
  openTabs.add(tab.id);
  await saveOpenTabs(openTabs);
});
