export interface OpenIMSession {
    userID: string;
    token: string;
    apiAddr: string;
    wsAddr: string;
  }
  
  export type OpenIMConnectionStatus =
    | "idle"
    | "connecting"
    | "connected"
    | "failed"
    | "disconnected";