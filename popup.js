function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderChats(chats) {
  const output = document.getElementById("output");
  output.innerHTML = "";

  let turn = true;
  chats.forEach((chat) => {
    const div = document.createElement("div");
    let safeText = escapeHtml(
      chat.replace(/^You:\s*/, "").replace(/^ChatGPT:\s*/, "")
    );
    safeText = safeText.replace(/\n/g, "<br>");

    div.className = turn ? "message user" : "message chatgpt";
    turn = !turn;
    div.innerHTML = safeText;
    output.appendChild(div);

    const sep = document.createElement("div");
    sep.className = "separator";
    output.appendChild(sep);
  });
}

chrome.storage.local.get(["lastChats"], (result) => {
  if (result.lastChats) {
    renderChats(result.lastChats);
  }
});
chrome.storage.local.get(["save1"], (result) => {
  if (result.save1) {
    document.getElementById("save1").classList.add("filledslot");
    document.getElementById("load1").classList.remove("notfilledslot");
    setTimeout(() => {
      document.getElementById("save1").classList.remove("filledslot");
    }, 1000);
  }
});
chrome.storage.local.get(["save2"], (result) => {
  if (result.save2) {
    document.getElementById("save2").classList.add("filledslot");
    document.getElementById("load2").classList.remove("notfilledslot");
    setTimeout(() => {
      document.getElementById("save2").classList.remove("filledslot");
    }, 1000);
  }
});
chrome.storage.local.get(["save3"], (result) => {
  if (result.save3) {
    document.getElementById("save3").classList.add("filledslot");
    document.getElementById("load3").classList.remove("notfilledslot");
    setTimeout(() => {
      document.getElementById("save3").classList.remove("filledslot");
    }, 1000);
  }
});

document.getElementById("reset").addEventListener("click", () => {
  chrome.storage.local.remove("lastChats", () => {
    const output = document.getElementById("output");
    output.innerHTML = "";
  });
  chrome.storage.local.remove("save1", () => {});
  chrome.storage.local.remove("save2", () => {});
  chrome.storage.local.remove("save3", () => {});
  document.getElementById("save1").classList.remove("filledslot");
  document.getElementById("save2").classList.remove("filledslot");
  document.getElementById("save3").classList.remove("filledslot");
  document.getElementById("load1").classList.add("notfilledslot");
  document.getElementById("load2").classList.add("notfilledslot");
  document.getElementById("load3").classList.add("notfilledslot");
});

document.getElementById("save1").addEventListener("click", () => {
  chrome.storage.local.get(["lastChats"], (result) => {
    const chat = result.lastChats;
    if (!chat) return;
    chrome.storage.local.set({ save1: chat }, () => {});
    document.getElementById("save1").classList.add("filledslot");
    document.getElementById("load1").classList.remove("notfilledslot");
    setTimeout(() => {
      document.getElementById("save1").classList.remove("filledslot");
    }, 1000);
  });
});
document.getElementById("save2").addEventListener("click", () => {
  chrome.storage.local.get(["lastChats"], (result) => {
    const chat = result.lastChats;
    if (!chat) return;
    chrome.storage.local.set({ save2: chat }, () => {});
    document.getElementById("save2").classList.add("filledslot");
    document.getElementById("load2").classList.remove("notfilledslot");
    setTimeout(() => {
      document.getElementById("save2").classList.remove("filledslot");
    }, 1000);
  });
});
document.getElementById("save3").addEventListener("click", () => {
  chrome.storage.local.get(["lastChats"], (result) => {
    const chat = result.lastChats;
    if (!chat) return;
    chrome.storage.local.set({ save3: chat }, () => {});
    document.getElementById("save3").classList.add("filledslot");
    document.getElementById("load3").classList.remove("notfilledslot");
    setTimeout(() => {
      document.getElementById("save3").classList.remove("filledslot");
    }, 1000);
  });
});

document.getElementById("load1").addEventListener("click", () => {
  chrome.storage.local.get(["save1"], (result) => {
    if (result.save1) {
      renderChats(result.save1);
      chrome.storage.local.set({ lastChats: result.save1 }, () => {});
    }
  });
});
document.getElementById("load2").addEventListener("click", () => {
  chrome.storage.local.get(["save2"], (result) => {
    if (result.save2) {
      renderChats(result.save2);
      chrome.storage.local.set({ lastChats: result.save2 }, () => {});
    }
  });
});
document.getElementById("load3").addEventListener("click", () => {
  chrome.storage.local.get(["save3"], (result) => {
    if (result.save3) {
      renderChats(result.save3);
      chrome.storage.local.set({ lastChats: result.save3 }, () => {});
    }
  });
});

document.getElementById("save").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "getChats" }, (response) => {
      if (!response?.chats || response.chats.length === 0) return;

      chrome.storage.local.set({ lastChats: response.chats }, () => {
        renderChats(response.chats);
      });
    });
  });
});

document.getElementById("download").addEventListener("click", () => {
  chrome.storage.local.get(["lastChats"], (result) => {
    const chats = result.lastChats;

    if (chats && chats.length > 0) {
      downloadChats(chats);
    } else {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(
          tabs[0].id,
          { action: "getChats" },
          (response) => {
            if (!response?.chats || response.chats.length === 0) return;
            downloadChats(response.chats);
          }
        );
      });
    }
  });
});

function downloadChats(chats) {
  let txtContent = "";
  chats.forEach((chat) => {
    txtContent += chat + "\n";
    txtContent += "\n----------------------------------------\n\n";
  });

  const blob = new Blob([txtContent], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "chat.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
