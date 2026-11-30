// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, useNavigate } from "react-router-dom";
import App from "./App";
import "./index.css";
import { messaging, onMessage } from "./firebase";
import AuthProvider from "./context/AuthContext";
import { WalletProvider } from "./context/WalletContext";
import { AlertProvider } from "./hooks/useAlert";
import { registerSW } from "virtual:pwa-register";
import { CallProvider } from "./context/CallContext";
import { LoginPopupProvider } from "./context/LoginPopupContext"; // ✅ ADD THIS

// ✅ Register Service Worker (PWA)
const updateSW = registerSW({
  onNeedRefresh() {
    console.log("🔄 New version available. Refreshing...");
    updateSW(true);
  },
  onOfflineReady() {
    console.log("📦 App is ready to work offline!");
  },
});

function FirebaseHandler() {
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!messaging) return;

    const ringtone = new Audio("/sounds/ringtone.mp3");
    ringtone.loop = true;

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("📩 Foreground Message received: ", payload);

      navigate("/incomingcall");

      ringtone.play().catch(() => {
        console.warn("🔕 Autoplay blocked");
      });

      setTimeout(() => {
        ringtone.pause();
        ringtone.currentTime = 0;
      }, 30000);
    });

    return () => unsubscribe();
  }, [navigate]);

  return null;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <LoginPopupProvider> {/* ✅ ADD HERE */}
          <WalletProvider>
            <CallProvider>
              <FirebaseHandler />
              <AlertProvider>
                <App />
              </AlertProvider>
            </CallProvider>
          </WalletProvider>
        </LoginPopupProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
