import {
  CbEvents,
  type MessageItem,
  type WSEvent,
} from "@openim/wasm-client-sdk";

import { openIM } from "./openim";

let eventsInitialized = false;

type OpenIMMessageListener = (messages: MessageItem[]) => void;

const messageListeners = new Set<OpenIMMessageListener>();

export function subscribeToOpenIMMessages(listener: OpenIMMessageListener) {
  messageListeners.add(listener);

  return () => {
    messageListeners.delete(listener);
  };
}

export function initializeOpenIMEvents() {
  if (eventsInitialized) {
    console.log("ℹ️ OpenIM realtime events already initialized");

    return;
  }

  eventsInitialized = true;

  console.log("📡 Initializing OpenIM realtime events...");

  openIM.on(CbEvents.OnRecvNewMessages, (event: WSEvent<MessageItem[]>) => {
    console.log("📩 OpenIM new message event received");

    console.log("📩 Full event:", event);

    console.log("📩 Messages:", event.data);

    for (const message of event.data) {
      console.log("💬 OpenIM message:", {
        clientMsgID: message.clientMsgID,

        serverMsgID: message.serverMsgID,

        sendID: message.sendID,

        recvID: message.recvID,

        content: message.textElem?.content,

        textContent: message.textElem?.content,

        contentType: message.contentType,

        senderNickname: message.senderNickname,

        createTime: message.createTime,
      });
    }

    // Notify React subscribers.
    messageListeners.forEach((listener) => {
      listener(event.data);
    });
  });

  console.log("✅ OpenIM realtime events initialized");
}
