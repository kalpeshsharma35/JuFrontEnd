import { useEffect, useState } from "react";
import { useCall } from "@/context/CallContext"; // ✅ use hook instead of importing `trtc`
import {
  ArrowLeft,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import axiosInstance from "@/components/utils/axios";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/context/WalletContext";
import TopUpDrawer from "@/components/TopUpDrawer";
import GiftDrawer from "@/components/GiftDrawer";
import { useLocation } from "react-router-dom";
import { useChat } from "@/context/ChatContext";

export default function VideoCallPage() {
  const {
    trtcInstance,
    isMicOn,
    isCameraOn,
    handleExitRoom,
    toggleMic,
    toggleCamera,
    callDuration,
    showCallUI,
    handleSendMessage: sendInCallMessage,
    messages,
    setMessages,
    showTimer,
    handleSendGift,
  } = useCall();
  const { appendFakeMessage } = useChat(); // ✅ ChatContext
  const { rechargeBalance, refreshWallet, deductRecharge } = useWallet();
  const [gifts, setGifts] = useState<any[]>([]);
  const { user } = useAuth();
  const location = useLocation();
  const hostData = location.state;
  const [loadingGifts, setLoadingGifts] = useState(false);
  const [showGiftDrawer, setShowGiftDrawer] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [loadingRecharge, setLoadingRecharge] = useState(false);
  const [rechargePlans, setRechargePlans] = useState<any[]>([]);
  const [showChatInput, setShowChatInput] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [toastQueue, setToastQueue] = useState<
    { message: string; type: "success" | "error" | "warning" | "info" }[]
  >([]);
  const handleLeave = () => {
    handleExitRoom();
  };
  const showToast = (
    message: string,
    type: "success" | "error" | "warning" | "info" = "info"
  ) => {
    setToastQueue((prev) => [...prev, { message, type }]);
    setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3000);
  };
  useEffect(() => {
    if (user) {
      fetchGifts();
      fetchRechargePlans();
      refreshWallet();
    }
  }, [user]);

  const fetchRechargePlans = async () => {
    setLoadingRecharge(true);
    try {
      const res = await axiosInstance.get("/admin/recharge-plans");
      setRechargePlans(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch recharge plans:", err);
    } finally {
      setLoadingRecharge(false);
    }
  };

  useEffect(() => {
    if (!trtcInstance) return;

    const handleTrtcError = (err: any) => {
      console.error("TRTC Global Error:", err);
      if (err?.message?.includes("no camera detected")) {
        showToast("📷 No camera detected. Please check your device.", "error");
      } else if (err?.message?.includes("NotAllowedError")) {
        showToast(
          "🚫 Camera access denied. Please allow permissions.",
          "error"
        );
      } else {
        showToast("⚠️ TRTC Error: " + err.message, "error");
      }
    };

    trtcInstance.on("ERROR", handleTrtcError);

    const timer = setTimeout(() => {
      const viewElement = document.getElementById("local-video");
      if (viewElement) {
        trtcInstance
          .startLocalVideo({ view: "local-video" })
          .then(() => console.log("✅ Local video started"))
          .catch((err: any) => {
            showToast("❌ Error starting local video:" + err, "error");
          });
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      trtcInstance.off("ERROR", handleTrtcError);
    };
  }, [trtcInstance]);

  const fetchGifts = async () => {
    setLoadingGifts(true);
    try {
      const res = await axiosInstance.get("/gifts");
      const giftsArray = Array.isArray(res.data)
        ? res.data
        : res.data.data || [];
      setGifts(
        giftsArray.map((gift: any) => ({
          id: gift.id,
          name: gift.name,
          price: gift.price_in_coins,
          icon: gift.icon_url,
          animation: "star",
          sound: "/gift-pop.mp3",
          big: gift.price_in_coins > 100,
          emoji: gift.icon_url,
        }))
      );
    } catch (err) {
      console.error("Failed to fetch gifts:", err);
    } finally {
      setLoadingGifts(false);
    }
  };

  const handleTopUpClose = () => {
    setShowTopUp(false);
  };
  // ✅ Unified handleSendMessage
  const handleSendMessage = (msg: string) => {
    // const hostData ={"unique_id":48756986 , "host_name":"Host Name", "profile_photo":"/default-avatar.png"}; // Replace with actual host data from context or props
    if (!msg.trim() || !hostData?.unique_id) return;

    // 1️⃣ Send in CallContext
    sendInCallMessage(msg, hostData.unique_id);

    // 2️⃣ Append to ChatContext
    appendFakeMessage(
      hostData.unique_id,
      {
        id: Date.now().toString(),
        message: msg.trim(),
        type: "text",
        sender: "user",
      },
      hostData.host_name || "Host",
      hostData.profile_photo || "/default-avatar.png"
    );

    setChatMessage(""); // clear input
  };
  console.log("messages", messages);

  return (
    <div className="relative w-full h-screen flex flex-col bg-black text-white">
      {/* Back Button */}
      <div className="absolute top-3 left-3 z-50">
        <button
          onClick={() => setShowConfirm(true)}
          className="p-2 bg-black/50 backdrop-blur-md rounded-full text-white shadow-lg"
        >
          <ArrowLeft size={18} />
        </button>
      </div>

      {/* Timer */}
      {showTimer && (
        <div className="absolute top-3 right-3 z-50 px-4 py-2 bg-black/50 backdrop-blur-md rounded-full text-sm font-mono shadow-lg">
          {callDuration}
        </div>
      )}

      {/* Chat messages preview */}
      {}
      <div className="absolute bottom-40 left-0 w-full px-3 space-y-1 max-h-[40%] overflow-y-auto custom-scrollbar pointer-events-none z-50">
        {messages.map((msg: any, i: number) => (
          <div key={i} className="flex items-start gap-2 justify-start">
            {/* Avatar (always on the left) */}
            {/* <img
              src={hostData?.profile_photo || "/avatars/default.png"}
              className="w-6 h-6 rounded-full border border-white"
            /> */}

            {/* Render message types */}
            {msg.type === "gift" ? (
              <div className="bg-pink-500/20 border border-pink-400 px-4 py-2 rounded-xl text-pink-200 text-sm max-w-[80%] animate-bounce shadow">
                <div className="flex items-center gap-2">
                  <img
                    src={msg.giftImage}
                    alt={msg.giftName}
                    className="w-8 h-8 rounded shadow-lg"
                  />
                  <div>
                    <p>
                      🎁 <b>{msg.giftName}</b>{" "}
                      <span className="text-xs">(💎 {msg.giftPrice})</span>
                    </p>
                    <p className="text-xs opacity-80">
                      {msg.sender === "me"
                        ? "You sent this gift"
                        : `${msg.sender} sent a gift`}
                    </p>
                  </div>
                </div>
              </div>
            ) : msg.type === "image" ? (
              <img
                src={msg.imageUrl}
                alt="Image"
                className="max-w-[200px] rounded-lg border border-purple-500 shadow-md"
              />
            ) : msg.type === "audio" ? (
              <audio controls className="w-48">
                <source src={msg.audioUrl} type="audio/mpeg" />
              </audio>
            ) : msg.type === "video" ? (
              <video
                controls
                className="max-w-[200px] rounded-lg border border-purple-500 shadow-md"
              >
                <source src={msg.videoUrl} type="video/mp4" />
              </video>
            ) : msg.type === "file" ? (
              <a
                href={msg.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-500/20 border border-blue-400 px-3 py-2 rounded-lg text-blue-200 text-sm hover:bg-blue-500/30"
              >
                📁 {msg.fileName}
              </a>
            ) : (
              <p className="bg-black/40 text-white text-[12px] rounded-2xl px-3 py-1 max-w-[70%] shadow">
                <strong className="text-pink-300">{msg.sender}:</strong>{" "}
                {msg.text}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Remote videos */}
      <div
        id="remote-videos"
        className="relative w-full h-full bg-black rounded-2xl overflow-hidden"
      ></div>

      {/* Local video */}
      <div
        id="local-video"
        className="absolute bottom-40 right-4 w-28 h-40 rounded-xl overflow-hidden shadow-lg border-2 border-white z-50"
      ></div>

      {/* Bottom Controls */}
      <div className="absolute bottom-4 w-full flex items-center justify-center gap-6">
        <button
          onClick={() => setShowChatInput((prev) => !prev)}
          className="p-3 bg-white/20 rounded-full"
        >
          💬
        </button>
        <button
          onClick={() => setShowConfirm(true)}
          className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-red-700"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
        <button
          onClick={toggleMic}
          className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg bg-gray-800 hover:bg-gray-700"
        >
          {isMicOn ? (
            <Mic className="w-6 h-6" />
          ) : (
            <MicOff className="w-6 h-6" />
          )}
        </button>
        <button
          onClick={toggleCamera}
          className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg bg-gray-800 hover:bg-gray-700"
        >
          {isCameraOn ? (
            <Video className="w-6 h-6" />
          ) : (
            <VideoOff className="w-6 h-6" />
          )}
        </button>
        <button
          onClick={() => setShowGiftDrawer(true)}
          className="p-3 bg-white rounded-full shadow"
        >
          🎁
        </button>
      </div>

      {/* Chat Input Overlay */}
      <AnimatePresence>
        {showChatInput && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-20 transform -translate-x-1/2 flex flex-1 w-[90%] max-w-md bg-black/80 border border-gray-500/50 rounded-full px-4 py-3 items-center gap-2 z-50 shadow-lg backdrop-blur-md"
          >
            <input
              type="text"
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-black/40 border border-gray-600/50 rounded-full text-white text-sm outline-none px-3 py-2 placeholder-white backdrop-blur-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendMessage(chatMessage);
              }}
              autoFocus
            />
            <button
              onClick={() => handleSendMessage(chatMessage)}
              className="bg-pink-600 px-5 py-2 rounded-full text-white text-xs flex-shrink-0 shadow-md hover:bg-pink-700 transition"
            >
              Send
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Confirmation Modal */}
      {showConfirm}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full text-center">
            <h2 className="text-lg font-semibold mb-4">Leave Chat?</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to end the call?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleLeave}
                className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                Leave
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Gift Drawer */}
      {/* <GiftDrawer
        isOpen={showGiftDrawer}
        onClose={() => setShowGiftDrawer(false)}
        gifts={gifts}
        receiverId={hostData?.unique_id}
         onSendGift={handleSendGift} // from useCall()
        onTopUpClick={() => {
          setShowGiftDrawer(false);
          setShowTopUp(true);
        }}
      /> */}

      <GiftDrawer
        isOpen={showGiftDrawer}
        onClose={() => setShowGiftDrawer(false)}
        gifts={gifts}
        onTopUpClick={() => {
          setShowGiftDrawer(false);
          setShowTopUp(true);
        }}
        receiverId={hostData?.unique_id}
        onSendGift={handleSendGift} // from useCall()
        mode="call"
      />

      {/* Top-Up Drawer */}
      {showTopUp && (
        <TopUpDrawer isOpen={showTopUp} onClose={handleTopUpClose} />
      )}
    </div>
  );
}
