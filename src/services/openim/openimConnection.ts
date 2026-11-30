import {
  Platform,
  SdkEvent,
} from "@openim/wasm-client-sdk";

import axiosInstance from "@/components/utils/axios";

import { openIM } from "./openim";
import { initializeOpenIMEvents } from "./openimEvents";

import type {
  OpenIMConnectionStatus,
  OpenIMSession,
} from "./openimTypes";

let initialized = false;
let connected = false;

let connectionStatus: OpenIMConnectionStatus =
  "idle";

type ConnectionStatusListener = (
  status: OpenIMConnectionStatus,
) => void;

const connectionStatusListeners =
  new Set<ConnectionStatusListener>();

export function getOpenIMConnectionStatus(): OpenIMConnectionStatus {
  return connectionStatus;
}

export function isOpenIMConnected(): boolean {
  return connected;
}

function notifyConnectionStatus() {
  connectionStatusListeners.forEach(
    (listener) => {
      listener(connectionStatus);
    },
  );
}

export function subscribeToOpenIMConnection(
  listener: ConnectionStatusListener,
) {
  connectionStatusListeners.add(listener);

  // Immediately give the subscriber the current status.
  listener(connectionStatus);

  return () => {
    connectionStatusListeners.delete(
      listener,
    );
  };
}

/**
 * Initialize OpenIM connection lifecycle events.
 */
function initializeOpenIMConnectionEvents() {
  if (initialized) {
    return;
  }

  initialized = true;

  console.log(
    "📌 Registering OpenIM connection event listeners...",
  );

  openIM.on(
    SdkEvent.OnConnecting,
    () => {
      connectionStatus = "connecting";

      console.log(
        "🔄 OpenIM connecting...",
      );

      notifyConnectionStatus();
    },
  );

  openIM.on(
    SdkEvent.OnConnectSuccess,
    () => {
      connected = true;
      connectionStatus = "connected";

      console.log(
        "✅ OpenIM connected",
      );

      notifyConnectionStatus();
    },
  );

  openIM.on(
    SdkEvent.OnConnectFailed,
    (error) => {
      connected = false;
      connectionStatus = "failed";

      console.error(
        "❌ OpenIM connection failed:",
        error,
      );

      notifyConnectionStatus();
    },
  );

  console.log(
    "✅ OpenIM connection event listeners registered",
  );
}

/**
 * Get OpenIM session from our NestJS backend.
 */
async function getOpenIMSession(): Promise<OpenIMSession> {
  console.log(
    "📡 Calling /openim/session...",
  );

  const response =
    await axiosInstance.get(
      "/openim/session",
      {
        params: {
          platformID: Platform.Web,
        },
      },
    );

  console.log(
    "✅ /openim/session response:",
    response.data?.data,
  );

  return response.data.data;
}

export async function connectOpenIM(): Promise<void> {
  console.log(
    "🚀 connectOpenIM() called",
  );

  if (connected) {
    console.log(
      "ℹ️ OpenIM already connected",
    );

    return;
  }

  initializeOpenIMConnectionEvents();

  initializeOpenIMEvents();

  try {
    const session =
      await getOpenIMSession();

    const {
      userID,
      token,
      apiAddr,
      wsAddr,
    } = session;

    console.log(
      "👤 OpenIM userID:",
      userID,
    );

    console.log(
      "🔑 OpenIM token exists:",
      !!token,
    );

    console.log(
      "🌐 OpenIM apiAddr:",
      apiAddr,
    );

    console.log(
      "🔌 OpenIM wsAddr:",
      wsAddr,
    );

    connectionStatus = "connecting";

    notifyConnectionStatus();

    console.log(
      "🚪 Calling OpenIM login...",
    );

    await openIM.login({
      userID,
      token,
      platformID: Platform.Web,

      apiAddr:
        "http://168.144.210.70:10002",

      wsAddr:
        "ws://168.144.210.70:10001",
    });

    console.log(
      "✅ openIM.login() promise completed",
    );
  } catch (error) {
    connected = false;
    connectionStatus = "failed";

    notifyConnectionStatus();

    console.error(
      "❌ connectOpenIM() failed:",
      error,
    );

    throw error;
  }
}
