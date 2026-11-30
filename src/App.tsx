import { Routes, Route, useNavigate } from "react-router-dom";
import { connectOpenIM } from "@/services/openim/openimConnection";
import { useAuth } from "@/hooks/useAuth";
import Login from "./pages/Login";
import Home from "./pages/Home";
import AppLayout from "./components/Layout";
import HistoryPage from "./pages/History";
import IncomingCall from "./pages/IncomingCall";
import ProfilePage from "./pages/Profile";
import AudioPermissionPopup from "./components/AudioPermissionPopup";
import LiveRoomPage from "./pages/LiveRoomPage";
import LiveStreamPage from "./pages/LiveStreamPage";
import OfflinePage from "./pages/Offline";
import { useEffect, useState } from "react";
import { setNavigate } from "./components/utils/NavigationService";
import { motion, AnimatePresence } from "framer-motion";
import { ChatProvider, useChat } from "./context/ChatContext";
import {
  initFakeInteractionEngine,
  setAppendFakeMessage,
} from "@/components/utils/fakeInteractionEngine";
import HostProfilePage from "./pages/HostProfile";
import MessagesListPage from "./pages/MessagesListPage";
import ChatPage from "./pages/ChatPage";
import VideoCallPage from "./pages/VideoCallPage";
import { StreamProvider } from "./context/StreamContext";
import AgencyCentre from "./pages/AgencyCentre";
import HostIncomeDetails from "./pages/HostIncomeDetails";
import TraderCoinsForm from "./pages/TraderCoinsForm";
import UserAgreementPage from "./pages/UserAgreementPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import LeaderboardPage from "./pages/leaderboard/LeaderboardPage";
import WeeklyRankingRewards from "./pages/leaderboard/WeeklyRankingRewards";
import ContributorLeaderboard from "./pages/leaderboard/ContributorLeaderboard";
import DeleteUserPage from "./pages/DeleteUser";
import OpenIMTestPage from "@/pages/openim/OpenIMTestPage";
import { OpenIMProvider } from "@/services/openim/OpenIMProvider";
type CallStatus = "ringing" | "picked" | "missed";

type FakeMessage = {
  id: number | string;
  message: string;
  type: "text" | "image" | "video" | "audio" | "video_call" | "audio_call";
  media_url?: string;
  sender: "user" | "host";
  call_status?: CallStatus;
  url?: string;
};

const InnerApp = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { appendFakeMessage, conversations } = useChat();

  const [engineInitialized, setEngineInitialized] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [showInstalledToast, setShowInstalledToast] = useState(false);
  const [platform, setPlatform] = useState<
    "chrome" | "ios" | "desktop" | "other"
  >("other");
 

  useEffect(() => {
    setNavigate(navigate);
  }, [navigate]);

  // Inject appendFakeMessage safely
  useEffect(() => {
    if (typeof appendFakeMessage === "function") {
      setAppendFakeMessage(
        (
          hostId: number,
          newMsg: FakeMessage,
          injectedHostName: string,
          injectedHostImage: string
        ) => {
          if (!appendFakeMessage) return;

          const conv = conversations.find((c) => c.host_id === hostId);

          const resolvedHostName =
            conv?.host_name || injectedHostName || `Host ${hostId}`;
          const resolvedHostImage =
            conv?.avatarUrl ||
            injectedHostImage ||
            `https://randomuser.me/api/portraits/women/${hostId}.jpg`;

          appendFakeMessage(
            hostId,
            {
              ...newMsg,
              id: newMsg.id.toString(),
              sender:
                newMsg.sender === "user" || newMsg.sender === "host"
                  ? newMsg.sender
                  : "host",
              type: newMsg.type || "text",
            },
            resolvedHostName,
            resolvedHostImage
          );
        }
      );
    }
  }, [appendFakeMessage, conversations]);

  // Initialize fake message engine safely with backend check
  useEffect(() => {
    const initEngine = async () => {
      if (engineInitialized) return; // Only run if engine is not yet initialized
      if (typeof appendFakeMessage !== "function") {
        console.log("appendFakeMessage not ready yet, waiting...");
        return;
      }

      try {
        console.log("Fetching fake messages config from backend...");
        const res = await fetch(
          "http://168.144.210.70:3000/admin/fake-messages/messages-status"
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        }
        const data = await res.json();
        console.log("✅ Config fetched:", data);

        if (data?.data?.enabled) {
          console.log(
            "🟢 Fake messages enabled by backend. Starting engine..."
          );
          initFakeInteractionEngine(navigate);
          setEngineInitialized(true);
        } else {
          console.log(
            "⚪ Fake messages disabled by backend. Engine not started."
          );
        }
      } catch (err) {
        console.error("Failed to fetch fake message config:", err);
      }
    };

    initEngine();
  }, [navigate, appendFakeMessage, engineInitialized]);

  // Platform detection
  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) setPlatform("ios");
    else if (/chrome|edg|brave/.test(ua)) setPlatform("chrome");
    else if (/mac/.test(ua)) setPlatform("desktop");
    else setPlatform("other");
  }, []);

  // Auto-hide banner if installed
  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;
    if (isStandalone) setShowBanner(false);
  }, []);

  // Show banner based on platform
  useEffect(() => {
    if (platform === "ios" || platform === "desktop") setShowBanner(true);
  }, [platform]);

  // Install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true;
      if (!isStandalone) {
        setDeferredPrompt(e as any);
        setShowBanner(true);
      }
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    const handleAppInstalled = () => {
      setShowInstalledToast(true);
      setTimeout(() => setShowInstalledToast(false), 3000);
    };
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => window.removeEventListener("appinstalled", handleAppInstalled);
  }, []);

  const handleInstallClick = () => {
    if (platform === "chrome" && deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(() => {
        setDeferredPrompt(null);
        setShowBanner(false);
      });
    } else if (platform === "ios") alert("📱 iOS: Share → Add to Home Screen");
    else if (platform === "desktop")
      alert("🖥️ macOS Safari: File → Add to Dock");
    else alert("⚠️ Browser not supported for auto-install.");
  };

  const handleDismissBanner = () => setShowBanner(false);

  return (
    <>
      <AudioPermissionPopup />

      {/* App Installed Toast */}
      <AnimatePresence>
        {showInstalledToast && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-green-600 text-white px-4 py-2 rounded-full shadow-lg z-50"
          >
            🎉 App Installed Successfully!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Install Banner */}
      <AnimatePresence>
        {showBanner && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-12 left-0 w-full bg-gradient-to-r from-purple-600 to-blue-500 text-white px-4 py-3 shadow-lg flex items-center justify-between z-50"
          >
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="App Logo"
                className="w-10 h-10 rounded-lg shadow"
              />
              <div>
                <p className="font-semibold text-lg">Install Our App</p>
                {platform === "ios" ? (
                  <p className="text-sm text-white/80">
                    Tap "Share" → "Add to Home Screen"
                  </p>
                ) : (
                  <p className="text-sm text-white/80">
                    Quick access, full-screen experience!
                  </p>
                )}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleInstallClick}
                className="bg-white text-purple-700 px-4 py-2 rounded-full font-medium shadow hover:bg-purple-100 transition"
              >
                {platform === "ios" ? "How to Install" : "Install"}
              </button>
              <button
                onClick={handleDismissBanner}
                className="bg-white/20 px-3 py-2 rounded-full text-sm hover:bg-white/30"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* App Routes */}
      <Routes>
        <Route
          path="/"
          element={
            <AppLayout>
              <Home />
            </AppLayout>
          }
        />
        <Route
          path="videocall/:hostId"
          element={
            <AppLayout>
              <VideoCallPage />
            </AppLayout>
          }
        />
        {/* <Route path="/offline" element={<OfflinePage />} /> */}
        <Route
          path="livestream/:hostId"
          element={
            <AppLayout>
              <StreamProvider>
                <LiveStreamPage />
              </StreamProvider>
            </AppLayout>
          }
        />
        <Route
          path="liveroom/:hostId"
          element={
            <AppLayout>
              <LiveRoomPage />
            </AppLayout>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/user-agreement" element={<UserAgreementPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/delete-user" element={<DeleteUserPage />} />
        <Route
          path="/profile"
          element={
            <AppLayout>
              <ProfilePage />
            </AppLayout>
          }
        />
        <Route
          path="/history"
          element={
            <AppLayout>
              <HistoryPage />
            </AppLayout>
          }
        />
        <Route
          path="/conversations"
          element={
            <AppLayout>
              <MessagesListPage />
            </AppLayout>
          }
        />
        <Route
          path="/messages/:hostId"
          element={
            <AppLayout>
              <ChatPage />
            </AppLayout>
          }
        />
        <Route
          path="/host-profile/:hostId"
          element={
            <AppLayout>
              <HostProfilePage />
            </AppLayout>
          }
        />
        <Route path="/incomingcall" element={<IncomingCall />} />
        <Route path="/agencycenter" element={<AgencyCentre />} />
        <Route
          path="/top-contributors/:hostId"
          element={<ContributorLeaderboard />}
        />
        <Route
          path="/weeklyrankingrewards"
          element={<WeeklyRankingRewards />}
        />
        <Route path="/agency/hosts/:id" element={<HostIncomeDetails />} />
        <Route path="/trader/coins" element={<TraderCoinsForm />} />
        <Route path="/leaderboard/:type" element={<LeaderboardPage />} />
        <Route
          path="/openim-test"
          element={
            <OpenIMProvider userId={user?.id}>
              <OpenIMTestPage />{" "}
            </OpenIMProvider>
          }
        />
      </Routes>
    </>
  );
};

const App = () => {
  const { user } = useAuth();

  return (
    <ChatProvider userId={user?.id}>
      <InnerApp />
    </ChatProvider>
  );
};

export default App;
