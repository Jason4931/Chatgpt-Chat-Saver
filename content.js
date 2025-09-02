function getChats() {
  const messages = [
    ...document.querySelectorAll("div[data-message-author-role]"),
  ];
  return messages.map((el) => el.innerText.trim()).filter(Boolean);
}

chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
  if (req.action === "getChats") {
    sendResponse({ chats: getChats() });
  }
});
