import { NavigateFunction } from "react-router-dom";

type CallStatus = "ringing" | "picked" | "missed";

export type FakeMessage = {
  id: number;
  message: string;
  type: "text" | "image" | "video" | "audio" | "video_call" | "audio_call";
  media_url?: string;
  sender: "user" | "host";
  call_status?: CallStatus;
  url?: string;
};

export type FakeMessageGroup = {
  host_id: number;
  host_name: string;
  avatarUrl?: string;
  url?: string;
  messages: FakeMessage[];
};

type MediaItem = {
  type: "image" | "video";
  url: string;
  caption: string;
};

// API endpoint
const API_URL =
  "/admin/fake-messages/random-groups?type=fake_message&limit=3";

// Flirty keywords
export const FLIRTY_KEYWORDS = /sexy|hot|kiss|love|😍|❤️|😘/i;

// Internal engine state
let fakeGroups: FakeMessageGroup[] = [];
let activeGroupIndex = 0;
let activeHost: FakeMessageGroup | null = null;
let messageQueue: FakeMessage[] = [];
let messageIndex = 0;
let navigateRef: NavigateFunction | null = null;
let engineStarted = false;

// Append message callback
let appendFakeMessage:
  | ((
      hostId: number,
      newMsg: FakeMessage,
      hostName: string,
      hostImage: string
    ) => void)
  | null = null;

export const setAppendFakeMessage = (
  fn: (
    hostId: number,
    newMsg: FakeMessage,
    hostName: string,
    hostImage: string
  ) => void
) => {
  appendFakeMessage = fn;
};

// Helpers
const getRandomDelay = (minSec: number, maxSec: number) =>
  Math.floor(Math.random() * (maxSec - minSec + 1) + minSec) * 1000;

const showToast = (
  message: string,
  redirectUrl: string,
  type: "success" | "error" | "warning" | "info" = "info"
) => {
  const containerId = "custom-toast-container";
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement("div");
    container.id = containerId;
    container.style.position = "fixed";
    container.style.top = "0";
    container.style.left = "0";
    container.style.width = "100%";
    container.style.zIndex = "9999";
    document.body.appendChild(container);
  }

  const toastEl = document.createElement("div");
  toastEl.style.background =
    type === "success"
      ? "#4CAF50"
      : type === "error"
      ? "#F44336"
      : type === "warning"
      ? "#FF9800"
      : "#2196F3";
  toastEl.style.color = "#fff";
  toastEl.style.padding = "15px";
  toastEl.style.fontFamily = "sans-serif";
  toastEl.style.fontSize = "16px";
  toastEl.style.textAlign = "center";
  toastEl.style.cursor = "pointer";
  toastEl.style.transition = "transform 0.3s ease-in-out";
  toastEl.style.transform = "translateY(-100%)";
  toastEl.textContent = message;

  toastEl.onclick = () => {
    window.location.href = redirectUrl;
  };

  container.appendChild(toastEl);

  setTimeout(() => {
    toastEl.style.transform = "translateY(0)";
  }, 50);
  setTimeout(() => {
    toastEl.style.transform = "translateY(-100%)";
    setTimeout(() => toastEl.remove(), 300);
  }, 5000);
};

// Flirty replies
const flirtyReplies = [
  "Oh really? You're making me blush 😘",
  "Haha, you're such a charmer 😉",
  "Stop it, you’ll make me fall for you 😍",
  "Awww, that's so sweet of you 💕",
  "Haha, you're so sweet ❤️",
  "You're dangerous... I might start liking you too 😏",
];

export const getFlirtyReply = () => {
  const randomIndex = Math.floor(Math.random() * flirtyReplies.length);
  return flirtyReplies[randomIndex];
};

export const trackFlirtyInteraction = (
  hostId: number,
  hostName: string,
  hostImage: string,
  type: string,
  reason: string
) => {
  const key = "flirty_interactions";
  const existing = JSON.parse(localStorage.getItem(key) || "[]");
  existing.push({ hostId, type, reason, timestamp: Date.now() });
  localStorage.setItem(key, JSON.stringify(existing));

  const replyMessage: FakeMessage = {
    id: Date.now(),
    message: getFlirtyReply(),
    type: "text",
    sender: "host",
  };

  if (appendFakeMessage) {
    setTimeout(() => {
      if (appendFakeMessage) {
        appendFakeMessage(hostId, replyMessage, hostName, hostImage || "/default-avatar.png");
      }
    }, getRandomDelay(2, 4));
  }
};

export const triggerFakeCall = (host: FakeMessageGroup) => {
  console.log("triggerFakeCall called with host:", host);
  if (!appendFakeMessage || !host) return;

  const videoMsg = host.messages.find((m) => m.type === "video" && m.url);
  // if (!videoMsg?.url) return;

  appendFakeMessage(
    host.host_id,
    {
      id: Date.now(),
      type: "video_call",
      message: "Incoming video call",
      sender: "host",
      call_status: "ringing",
      media_url: videoMsg ? videoMsg?.url : undefined,
    },
    host.host_name,
    host.avatarUrl || ""
  );
  console.log("🚨 Incoming video call from", navigateRef);
  if (navigateRef) {
    navigateRef("/incomingcall", {
      state: {
        host: {
          host_name: host.host_name,
          profile_image_url: host.avatarUrl,
          host_id: host.host_id,
          media_url: videoMsg ? videoMsg?.url : undefined,
        },
      },
    });
  }
};

export const triggerFakeMessage = (
  host: FakeMessageGroup,
  message: FakeMessage | { type: string; url?: string; text?: string }
) => {
  console.log("triggerFakeMessage called with host:", host, "and message:", message);
  if (!appendFakeMessage || !host) return;

  const newMessage: FakeMessage =
    "message" in message
      ? {
          id: (message as FakeMessage).id || Date.now(),
          message: (message as FakeMessage).message,
          type: (message as FakeMessage).type || "text",
          sender: "host",
          call_status: (message as FakeMessage).call_status,
          media_url: (message as FakeMessage).media_url,
        }
      : {
          id: Date.now(),
          message: message.text || "[Media]",
          type: (message.type as FakeMessage["type"]) || "text",
          media_url: message.url,
          sender: "host",
        };

  appendFakeMessage(host.host_id, newMessage, host.host_name, host.avatarUrl || "");

  if (newMessage.type !== "video_call") {
    showIncomingMessageAlert(
      host.host_name,
      newMessage.message,
      host.avatarUrl || ""
    );
    // showToast(`You have a new message from ${host.host_name}`, "/messages", "info");
  }
};
const playMessageSound = () => {
  const audio = new Audio("/message-tone.mp3");
  audio.volume = 1;
  audio.play().catch(() => {});
};
const showIncomingMessageAlert = (
  hostName: string,
  message: string,
  avatar: string
) => {
  playMessageSound();

  const old = document.getElementById("fake-msg-alert");
  if (old) old.remove();

  const el = document.createElement("div");
  el.id = "fake-msg-alert";

  el.innerHTML = `
    <img src="${avatar || "/default-avatar.png"}"/>
    <div class="content">
      <div class="title">${hostName}</div>
      <div class="msg">${message}</div>
      <div class="time">Now</div>
    </div>
    <button>Reply</button>
  `;

  Object.assign(el.style, {
    position: "fixed",
    top: "20px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "360px",
    background: "linear-gradient(135deg,#ff4b5c,#ff2d55)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    borderRadius: "14px",
    boxShadow: "0 12px 30px rgba(0,0,0,.3)",
    zIndex: "999999",
    fontFamily: "system-ui",
  });

  el.querySelector("img")!.style.cssText =
    "width:46px;height:46px;border-radius:50%;object-fit:cover";

  el.querySelector("button")!.onclick = () => {
    window.location.href = "/messages";
  };

  el.onclick = () => {
    window.location.href = "/messages";
  };

  document.body.appendChild(el);

  setTimeout(() => el.remove(), 5000);
};
export const showTypingIndicator = (host: FakeMessageGroup, cb: () => void) => {
  console.log(`${host.host_name} is typing...`);
  setTimeout(cb, getRandomDelay(3, 5));
};

// Sequential message sending
const getRandomReply = (host: FakeMessageGroup): FakeMessage | null => {
  if (messageIndex >= messageQueue.length) return null;
  return messageQueue[messageIndex++];
};

const sendMessagesSequentially = () => {
  if (!activeHost) return;

  const delaySequence = [15000, 20000, 15000, 20000];
  let delayIndex = 0;

  const sendNext = () => {
    if (!activeHost) return;

    const message = getRandomReply(activeHost);
    if (!message) {
      setTimeout(() => {
        activeGroupIndex = (activeGroupIndex + 1) % fakeGroups.length;
        activeHost = fakeGroups[activeGroupIndex];
        messageQueue = [...activeHost.messages];
        messageIndex = 0;
        delayIndex = 0;

        triggerFakeCall(activeHost);
        setTimeout(() => sendMessagesSequentially(), 10000);
      }, 25000);
      return;
    }

    triggerFakeMessage(activeHost, message);

    const delay = delaySequence[delayIndex % delaySequence.length];
    delayIndex++;
    setTimeout(sendNext, delay);
  };

  sendNext();
};

// Initialize engine
export const initFakeInteractionEngine = async (navigate: NavigateFunction) => {
  console.log("🚀 initFakeInteractionEngine called");

  console.log("engineStarted:", engineStarted);
  console.log("sessionStorage engineStarted:", sessionStorage.getItem("engineStarted"));

  if (engineStarted) {
    console.log("⚠️ Engine already running. Skipping duplicate init.");
    return;
  }
  engineStarted = true;
  console.log("✅ Engine started (single instance)");
  
  navigateRef = navigate;
  console.log("✅ Engine marked as started");

  if (!API_URL) {
    console.error("❌ API_URL is undefined! Cannot fetch fake messages.");
    return;
  }

  try {
    console.log("📡 Fetching fake messages from backend:", API_URL);
    const res = await fetch(API_URL);

    if (!res.ok) {
      console.error("❌ Fetch failed with status:", res.status, res.statusText);
      return;
    }

    const data = await res.json();
    console.log("✅ Fetched fake message groups:", data);

    // if (!data.enabled) {
    //   console.log("⚪ Fake messages disabled by backend. Engine stopped.");
    //   return;
    // }

    fakeGroups = data.data;
    if (!fakeGroups || fakeGroups.length === 0) {
      console.log("⚠️ No fake message groups available. Engine idle.");
      return;
    }

    activeGroupIndex = 0;
    activeHost = fakeGroups[activeGroupIndex];
    console.log("🎯 Active host selected:", activeHost.host_name, activeHost.host_id);

    messageQueue = [...activeHost.messages];
    console.log(`📝 Loaded ${messageQueue.length} messages into queue`);

    // Add missed video call message
    const missedCallMsg: FakeMessage = {
      id: Date.now() + 9999,
      message: "Missed video call",
      type: "video_call",
      sender: "host",
      call_status: "missed",
    };
    messageQueue.push(missedCallMsg);
    console.log("➕ Added missed call message to queue:", missedCallMsg);

    messageIndex = 0;

    console.log("⏳ Scheduling fake call trigger and message sending...");
    setTimeout(() => {
      console.log("📞 Triggering fake call for host:", activeHost!.host_name);
      triggerFakeCall(activeHost!);

      setTimeout(() => {
        console.log("💬 Starting sequential fake messages sending...");
        sendMessagesSequentially();
      }, 5000);
    }, 2500);

    console.log("✅ Fake interaction engine started successfully");

  } catch (err) {
    console.error("❌ Failed to initialize fake interaction engine:", err);
  }
};
