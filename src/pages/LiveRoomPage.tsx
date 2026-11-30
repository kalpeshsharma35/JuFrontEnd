import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LoginPopup from "../components/LoginPopup";
import Header from "@/components/Header";
import { useAuth } from "@/hooks/useAuth";
import { useParams } from "react-router-dom";
import axiosInstance from "@/components/utils/axios";
import TIMUploadPlugin from "tim-upload-plugin";
import TencentCloudChat, { Chat } from "@tencentcloud/chat"; // ✅
import TRTC from "trtc-sdk-v5";
import { useWallet } from "@/context/WalletContext"; // ✅ Import Wallet Context

export default function LiveRoomPage() {
  const { rechargeBalance, refreshWallet, deductRecharge } = useWallet();
  const { hostId } = useParams();
  const { user } = useAuth();
  const [userSig, setUserSig] = useState<string | null>(null);
  const [hostSig, setHostSig] = useState<string | null>(null); // For host
  const [sdkAppId, setSdkAppId] = useState<number | null>(null);
  const [host, setHost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  type ChatMessage =
    | { type: "text"; text: string; sender: string }
    | {
        type: "gift";
        giftName: string;
        giftImage: string;
        giftPrice: number;
        sender: string;
      }
    | { type: "image"; imageUrl: string; sender: string }
    | { type: "audio"; audioUrl: string; sender: string }
    | { type: "video"; videoUrl: string; sender: string }
    | { type: "file"; fileName: string; fileUrl: string; sender: string };
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [trtcInstance, setTrtcInstance] = useState<any>(null);
  const [reactions, setReactions] = useState<
    { id: number; emoji: string; left: number }[]
  >([]);
  const [giftAnimations, setGiftAnimations] = useState<
    { id: number; gift: string }[]
  >([]);
  const [confetti, setConfetti] = useState<
    { id: number; left: number; color: string }[]
  >([]);
  const [bannerQueue, setBannerQueue] = useState<
    { emoji: string; text: string }[]
  >([]);
  const [currentBanner, setCurrentBanner] = useState<{
    emoji: string;
    text: string;
  } | null>(null);

  const [gifts, setGifts] = useState<any[]>([]);
  const [rechargePlans, setRechargePlans] = useState<any[]>([]);
  const [loadingGifts, setLoadingGifts] = useState(false);
  const [loadingRecharge, setLoadingRecharge] = useState(false);

  const [showCallUI, setShowCallUI] = useState(false);

  const [isNearBottom, setIsNearBottom] = useState(true);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatRef = useRef<Chat | null>(null); // ✅ Properly typed
  const giftsPerPage = 4;
  const [currentPage, setCurrentPage] = useState(0);
  const [isMicOn, setIsMicOn] = useState(true); // 🎤 Microphone toggle state
  const [isCameraOn, setIsCameraOn] = useState(true); // 🎥 Camera toggle state
  const [callStartTime, setCallStartTime] = useState<number | null>(null);
  const [callDuration, setCallDuration] = useState<string>("00:00");
  const [isFollowing, setIsFollowing] = useState(false);
  const [toastQueue, setToastQueue] = useState<
    { message: string; type: "success" | "error" | "warning" | "info" }[]
  >([]);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [giftQueue, setGiftQueue] = useState<
    { id: number; gift: any; emoji: string; text: string }[]
  >([]);
  useEffect(() => {
    const fetchHostSig = async () => {
      if (!host) return;

      console.log("Fetching UserSig for HOST:", host.unique_id);
      try {
        const res = await axiosInstance.post("/tencent/generate-user-sig", {
          userId: host.unique_id,
        });

        console.log("UserSig (Host) fetched:", res.data);
        setHostSig(res.data.data.userSig);
      } catch (err) {
        console.error("Failed to fetch hostSig:", err);
      }
    };
    fetchHostSig();
  }, [host]);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callStartTime) {
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - callStartTime) / 1000);
        const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
        const seconds = String(elapsed % 60).padStart(2, "0");
        setCallDuration(`${minutes}:${seconds}`);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callStartTime]);
  useEffect(() => {
    const fetchUserSig = async () => {
      if (!user) return;

      console.log("Fetching UserSig for USER:", user.unique_id);
      try {
        const res = await axiosInstance.post("/tencent/generate-user-sig", {
          userId: user.unique_id,
        });

        console.log("UserSig (User) fetched:", res.data);
        setSdkAppId(res.data.data.sdkAppId); // Same SDKAppID for both
        setUserSig(res.data.data.userSig);
      } catch (err) {
        console.error("Failed to fetch userSig:", err);
      }
    };

    fetchUserSig();
  }, [user]);
  // ✅ Scroll handler to check if user is near bottom
  const handleScroll = () => {
    if (!messagesContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } =
      messagesContainerRef.current;
    setIsNearBottom(scrollHeight - scrollTop <= clientHeight + 50);
  };

  // ✅ Scroll to bottom when new messages come (only if near bottom)
  useEffect(() => {
    if (isNearBottom && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isNearBottom]);

  // ✅ Manual "scroll to bottom" function
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      setIsNearBottom(true);
    }
  };
  

  useEffect(() => {
    if (!sdkAppId || !userSig || !user) return;
  
    const initChat = async () => {
      const chatInstance = TencentCloudChat.create({ SDKAppID: sdkAppId });
      chatInstance.setLogLevel(0);
      chatInstance.registerPlugin({ "tim-upload-plugin": TIMUploadPlugin });
  
      try {
        const imResponse = await chatInstance.login({
          userID: user.unique_id,
          userSig: userSig,
        });
  
        console.log("✅ Chat login success:", imResponse.data);
        if (imResponse.data.repeatLogin) {
          console.log("⚠️ Repeat login:", imResponse.data.errorInfo);
        }
  
        chatRef.current = chatInstance;
  
        // ✅ Attach message listener ONLY after successful login
        chatInstance.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, onMessageReceived);
  
      } catch (imError) {
        console.warn("❌ Chat login error:", imError);
      }
    };
  
    const onMessageReceived = (event: any) => {
      console.log("📩 New messages received:", event.data);
    
      event.data.forEach((message: any) => {
        console.log("📩 Processing message:", message.type);
        console.log("📩 TencentCloudChat.TYPES.MSG_TEXT:", TencentCloudChat.TYPES.MSG_TEXT);
    
        switch (message.type) {
          case TencentCloudChat.TYPES.MSG_TEXT:
            try {
              // Parse the JSON text message safely
              const parsed = JSON.parse(message.payload.text);
    
              if (parsed.operationType === "tempMessage") {
                setMessages((prev) => [
                  ...prev,
                  {
                    type: "text",
                    text: parsed.userMessage, // ✅ Extract message content
                    senderName: parsed.userName, // ✅ Include sender name
                    sender: message.flow === "in" ? parsed.userName : "me",
                  },
                ]);
              } else {
                // If parsed JSON does not match expected format, fallback
                setMessages((prev) => [
                  ...prev,
                  {
                    type: "text",
                    text: message.payload.text,
                    sender: message.flow === "in" ? "other" : "me",
                  },
                ]);
              }
            } catch {
              // If it's plain text (not JSON)
              setMessages((prev) => [
                ...prev,
                {
                  type: "text",
                  text: message.payload.text,
                  sender: message.flow === "in" ? "other" : "me",
                },
              ]);
            }
            break;
          default:
            console.log("⚠️ Unsupported message type:", message.type);
        }
      });
    };
    
  
    initChat();
  
    return () => {
      if (chatRef.current) {
        chatRef.current.off(TencentCloudChat.EVENT.MESSAGE_RECEIVED, onMessageReceived); // ✅ Clean up listener
        chatRef.current.logout();
        chatRef.current = null;
      }
    };
  }, [sdkAppId, userSig, user]);
  

  useEffect(() => {
    const fetchHost = async () => {
      try {
        const res = await axiosInstance.get(`/hosts/${hostId}/profile`);
        setHost(res.data.data);
      } catch (err) {
        console.error("Failed to fetch host:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHost();
  }, [hostId]);

  useEffect(() => {
    if (user) {
      fetchGifts();
      fetchRechargePlans();
      refreshWallet();
    }
  }, [user]);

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

  const showToast = (
    message: string,
    type: "success" | "error" | "warning" | "info" = "info"
  ) => {
    setToastQueue((prev) => [...prev, { message, type }]);
    setTimeout(() => {
      setToastQueue((prev) => prev.slice(1)); // Remove oldest toast
    }, 3000);
  };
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
    if (!showCallUI || !host) return;

    const interval = setInterval(() => {
      // Check if rechargeBalance is less than call rate
      if (rechargeBalance < host.call_rate) {
        console.warn("⚠️ Insufficient rechargeBalance to continue the call.");
        showToast(
          "💎 rechargeBalance too low. Call ended automatically.",
          "error"
        );
        handleExitRoom();
        clearInterval(interval);
        return;
      }

      // Deduct per-minute cost
      deductRecharge(host.call_rate);
      console.log(`💎 Deducted ${host.call_rate} coins for 1 minute of call.`);
    }, 60000); // Every 60 seconds (1 minute billing)

    return () => clearInterval(interval); // Cleanup on call end
  }, [showCallUI, host, rechargeBalance, host?.call_rate]);
  useEffect(() => {
    if (showCallUI && rechargeBalance <= 0) {
      console.warn("⚠️ rechargeBalance ran out, ending call...");
      showToast("💎 rechargeBalance finished. Call ended.");
      handleExitRoom(); // ✅ End TRTC call
    }
  }, [rechargeBalance, showCallUI]);

  const handleSendMessage = async (
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter" && e.currentTarget.value.trim()) {
      const text = e.currentTarget.value.trim();
      e.currentTarget.value = "";

      if (!chatRef.current) return console.warn("Chat not initialized.");

      try {
        const message = chatRef.current.createTextMessage({
          to: host.unique_id,
          conversationType: TencentCloudChat.TYPES.CONV_C2C,
          payload: {
            text: JSON.stringify({
              operationType: "tempMessage",
              userName: user?.name,
              userMessage: text,
              messageType: "text",
            }),
          },
          needReadReceipt: false,
        });
        console.log("text message",message);
        await chatRef.current.sendMessage(message);

        // ✅ Add to UI with proper type
        setMessages((prev) => [...prev, { type: "text", text, sender: "me" }]);
      } catch (err) {
        console.error("❌ Failed to send:", err);
      }
    }
  };
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]); // ✅ Trigger on every new message
  const toggleMic = async () => {
    if (!trtcInstance) {
      console.warn("TRTC instance is not initialized!");
      return;
    }

    try {
      if (isMicOn) {
        await trtcInstance.stopLocalAudio();
        console.log("🔇 Microphone turned OFF");
      } else {
        await trtcInstance.startLocalAudio();
        console.log("🎤 Microphone turned ON");
      }
      setIsMicOn(!isMicOn);
    } catch (err) {
      console.error("❌ Mic toggle error:", err);
      showToast("⚠️ Failed to toggle microphone.");
    }
  };

  // 🔘 Toggle Camera
  const toggleCamera = async () => {
    if (!trtcInstance) {
      console.warn("TRTC instance is not initialized!");
      return;
    }

    try {
      if (isCameraOn) {
        await trtcInstance.stopLocalVideo();
        console.log("📷 Camera turned OFF");
      } else {
        const view = "local-video"; // The div where camera preview will be shown
        await trtcInstance.startLocalVideo({ view });
        console.log("📷 Camera turned ON");
      }
      setIsCameraOn(!isCameraOn);
    } catch (err) {
      console.error("❌ Camera toggle error:", err);
      showToast("⚠️ Failed to toggle camera.");
    }
  };
  const handleSendGift = async (
    gift: any,
    quantity: number = 1,
    giftType: "call_gift" | "message_gift" = "message_gift"
  ) => {
    try {
      console.log("🎁 Sending gift:", gift, "Quantity:", quantity);
      // 🔄 Ensure rechargeBalance is fresh if it's 0
      if (rechargeBalance === 0) {
        console.warn("Wallet rechargeBalance missing, refreshing...");
        await refreshWallet();
      }

      const totalCost = gift.price * quantity;

      // 🚨 Insufficient rechargeBalance check
      if (rechargeBalance < totalCost) {
        console.warn("❌ Insufficient rechargeBalance!");
        showToast("💎 You don't have enough coins to send this gift.", "error");
        setShowTopUp(true);
        return;
      }

      // ✅ Optimistically deduct rechargeBalance
      deductRecharge(totalCost);

      // 🎯 Send gift API request
      const res = await axiosInstance.post("/gifts/send", {
        receiver_id: host.unique_id,
        gift_id: gift.id,
        gift_type: giftType,
        context_id: host?.id || null, // Safely handle null if no call context
        quantity,
      });

      console.log("🎁 Gift API response:", res.data);

      // 🎨 Trigger gift animations & banner stack
      triggerGiftAnimation(gift, quantity);

      // 💬 Send gift as chat message (for host visibility)
      if (chatRef.current && user) {
        const message = chatRef.current.createTextMessage({
          to: host.unique_id,
          conversationType: TencentCloudChat.TYPES.CONV_C2C,
          payload: {
            text: JSON.stringify({
              operationType: "giftSendOnCall",
              userProfilePhoto: user?.profile_photo,
              sendGiftImage : gift.icon,
              userName: user?.name,
              messageType: "gift",
            }),
            description: `🎁 Sent ${quantity}x ${gift.name}`,
          },
        });
        console.log("gift message",message);
        await chatRef.current.sendMessage(message);

        // ➕ Add to local chat UI
        setMessages((prev) => [
          ...prev,
          {
            type: "gift",
            giftName: gift.name,
            giftPrice: gift.price,
            quantity,
            giftImage: gift.image,
            sender: "me",
          },
        ]);
      }

      // ✅ Success toast
      showToast(`🎁 Sent ${quantity}x ${gift.name}!`, "success");
    } catch (err: any) {
      console.error("❌ Gift send error:", err);
      showToast(
        "❌ Failed to send gift. Refunding rechargeBalance...",
        "error"
      );
      await refreshWallet();
    }
  };

  const triggerGiftAnimation = (gift: any, quantity: number = 1) => {
    const giftId = Date.now();

    // Push to queue (with quantity)
    setGiftQueue((prev) => [
      ...prev,
      {
        id: giftId,
        gift,
        emoji: gift.emoji,
        text: `🎁 Sent ${quantity}x ${gift.name}!`, // ✅ Show quantity in banner
      },
    ]);

    // Play gift sound
    new Audio(gift.sound).play().catch(() => {});

    // Floating emojis (repeat based on quantity for better effect)
    for (let i = 0; i < Math.min(quantity, 6); i++) {
      setTimeout(() => {
        setReactions((prev) => [
          ...prev,
          {
            id: Date.now() + i,
            emoji: gift.emoji,
            left: Math.random() * 80 + 10,
          },
        ]);
      }, i * 150);
    }

    // Confetti for big gifts
    if (gift.big) {
      const senderName = `User${Math.floor(Math.random() * 9999)}`;
      for (let i = 0; i < 40; i++) {
        const colors = ["#FF69B4", "#FFD700", "#ADFF2F", "#00BFFF", "#FF4500"];
        setTimeout(() => {
          setConfetti((prev) => [
            ...prev,
            {
              id: Date.now() + i,
              left: Math.random() * 100,
              color: colors[Math.floor(Math.random() * colors.length)],
            },
          ]);
        }, i * 50);
      }

      // Add banner for big gifts
      setGiftQueue((prev) => [
        ...prev,
        {
          id: giftId + 1,
          gift,
          emoji: gift.emoji,
          text: `🎉 ${senderName} sent a BIG ${gift.name}!`,
        },
      ]);
    }

    // Auto-remove after 3s
    setTimeout(() => {
      setGiftQueue((prev) =>
        prev.filter((g) => g.id !== giftId && g.id !== giftId + 1)
      );
    }, 3000);
  };

  if (loading)
    return <p className="text-white text-center mt-10">Loading host...</p>;
  if (!host)
    return <p className="text-red-400 text-center mt-10">Host not found!</p>;

  const totalPages = Math.ceil(gifts.length / giftsPerPage);
  const displayedGifts = gifts
    .slice()
    .reverse()
    .slice(currentPage * giftsPerPage, (currentPage + 1) * giftsPerPage);

  const startCall = async (hostId: number) => {
    console.log("Starting call with host:", hostId);
    if (!chatRef.current) {
      console.warn("Chat is not initialized!");
      return;
    }
    // ✅ 1. Check wallet rechargeBalance
    if (rechargeBalance === 0) {
      console.warn("Wallet rechargeBalance missing, refreshing...");
      await refreshWallet();
    }
    console.log("host.callRate", host);
    if (rechargeBalance < host.call_rate) {
      console.warn("❌ Insufficient rechargeBalance!");
      showToast("💎 You don't have enough coins to start this call.", "error");
      setShowTopUp(true);
      return;
    }
    // ✅ 2. Request mic permission
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log("✅ Microphone permissions granted.");
    } catch (err: any) {
      handleMediaError(err);
      return;
    }

    // ✅ 3. Check host status
    chatRef.current
      .getUserStatus({ userIDList: [`${hostId}`] })
      .then((imResponse: { data: { successUserList: any[] } }) => {
        const { successUserList } = imResponse.data;

        successUserList.forEach(async (item) => {
          const { statusType, customStatus } = item;

          if (customStatus?.toLowerCase() === "busy") {
            showToast("🚫 The host is currently busy. Please try again later.");
            return;
          }
          TencentCloudChat.TSignaling.INVITATION_TIMEOUT
          if (statusType === TencentCloudChat.TYPES.USER_STATUS_ONLINE) {
            if (!host) {
              console.warn("Host data missing!");
              return;
            }
            await sendCallInvite(user, host);
            deductRecharge(host.call_rate); // ✅ Deduct coins locally
          } else {
            showToast("❌ The host is offline or unavailable.");
          }
        });
      })
      .catch((imError: any) => {
        console.warn("getUserStatus error:", imError);
      });
  };
  const sendCallInvite = async (user: any, host: any) => {
    try {
      const inviteResponse = await chatRef.current!.invite({
        userID: host.unique_id,
        data: JSON.stringify({
          operationType: "videoCallInvitation",
          userId: user.unique_id,
          name: user.name,
          profilePhoto: user.profile_photo,
          // callRate: host.callRate.toString(),
          callRate: host.call_rate,
        }),
        timeout: 25,
        onlineUserOnly: true,
      });

      console.log("✅ Invite sent:", inviteResponse.inviteID);
      setShowCallUI(true);

      // 🎥 Initialize TRTC
      const trtc = TRTC.create();
      setTrtcInstance(trtc);


      // 🎥 Remote video listener
      trtc.on(TRTC.EVENT.REMOTE_VIDEO_AVAILABLE, ({ userId, streamType }) => {
        console.log(`🎥 Remote video available: ${userId}`);
        setCallStartTime(Date.now());
        const view = `${userId}_${streamType}`;
        const container = document.getElementById("remote-videos");

        if (container && !document.getElementById(view)) {
          const videoDiv = document.createElement("div");
          videoDiv.id = view;
          videoDiv.className = "w-full h-full rounded-2xl overflow-hidden";
          container.appendChild(videoDiv);
          trtc.startRemoteVideo({ userId, streamType, view });
        }
      });

      // 🚪 Remote user exit
      trtc.on(TRTC.EVENT.REMOTE_USER_EXIT, ({ userId }) => {
        console.log(`🚪 Remote user ${userId} left the room.`);
        const videoElement = document.getElementById(`${userId}_main`);
        if (videoElement) videoElement.remove();
        setShowCallUI(false);
        setCallStartTime(null);
        setCallDuration("00:00");
        showToast(`🚪 ${userId} has left the call.`);
        handleExitRoom();
      });

      // 🚨 Handle being kicked out
      trtc.on(TRTC.EVENT.KICKED_OUT, (error) => {
        console.error(`🚨 Kicked out: ${error.reason}`);
        showToast(`❌ Kicked out: ${error.reason}`);
        handleExitRoom();
      });

      // ✅ Exit previous room if any
      if (trtcInstance) {
        await trtcInstance.exitRoom();
        trtcInstance.destroy();
      }

      // 🚪 Enter TRTC Room
      await trtc.enterRoom({
        sdkAppId: sdkAppId!,
        userId: host.unique_id,
        userSig: hostSig!,
        strRoomId: inviteResponse.inviteID,
      });

      // ✅ Ensure local video container exists before starting video
      setTimeout(async () => {
        const videoContainer = document.getElementById("local-video");
        if (videoContainer) {
          await trtc.startLocalAudio();
          await trtc.startLocalVideo({ view: "local-video" });
          console.log("🎥 Local video started");
        } else {
          console.warn("⚠️ Local video container not found in DOM!");
        }
      }, 500); // Delay slightly to ensure UI renders
    } catch (err) {
      console.warn("❌ Call invite error:", err);
    }
  };
  const handleMediaError = (err: any) => {
    if (err.name === "NotFoundError") {
      showToast("⚠️ No microphone detected. Please connect a device.");
    } else if (err.name === "NotAllowedError") {
      showToast("🎤 Please allow microphone access.");
    } else {
      showToast("❌ Error accessing media devices: " + err.message);
    }
    console.error("Media device error:", err);
  };

  const handleExitRoom = async () => {
    if (!trtcInstance) return;
    try {
      await trtcInstance.exitRoom();
      console.log("✅ Exited TRTC room.");
      trtcInstance.destroy();
      setTrtcInstance(null);
      setShowCallUI(false); // Hide call UI
      setCallStartTime(null);
      setCallDuration("00:00");
    } catch (err) {
      console.error("❌ Failed to exit room:", err);
    }
  };
  const handleToggleFollow = async (hostId: string) => {
    try {
      if (isFollowing) {
        // Unfollow API
        await axiosInstance.post(`/hosts/${hostId}/unfollow`);
        setIsFollowing(false);
        showToast("🚫 Unfollowed the host.", "info");
      } else {
        // Follow API
        await axiosInstance.post(`/hosts/${hostId}/follow`);
        setIsFollowing(true);
        showToast("✅ You are now following this host!", "success");
      }
    } catch (err) {
      console.error("❌ Follow toggle error:", err);
      showToast("❌ Could not update follow status.", "error");
    }
  };
  return (
    <div className="w-full h-screen bg-gradient-to-b from-purple-950 via-purple-900 to-indigo-900 flex flex-col overflow-hidden relative">
      <audio ref={audioRef} src="/message.mp3" preload="auto" />
      <div className="absolute inset-0 pointer-events-none z-30">
        {/* 🎯 CONFETTI */}
        {confetti.map((c) => (
          <motion.div
            key={c.id}
            initial={{ y: -20, opacity: 1 }}
            animate={{ y: "110vh", opacity: 0 }}
            transition={{ duration: 3 }}
            className="absolute top-0 w-2 h-2 rounded-full"
            style={{ left: `${c.left}%`, backgroundColor: c.color, zIndex: 10 }}
          />
        ))}
      </div>
      {/* 🎯 GIFT BANNER */}
      <AnimatePresence>
        {currentBanner && (
          <motion.div
            key={currentBanner.text}
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 20, opacity: 1 }}
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-pink-600 to-purple-600 px-6 py-3 rounded-full shadow-lg text-white font-semibold text-lg z-50 flex items-center gap-2"
          >
            <span className="text-2xl">{currentBanner.emoji}</span>{" "}
            {currentBanner.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🎯 MAIN LAYOUT */}
      <div className="flex flex-1 pt-20 px-6 gap-4 relative z-20">
        {/* ✅ LEFT: Chat */}
        <div className="w-1/4 bg-black/30 rounded-2xl p-4 flex flex-col">
          <div className="flex-1 relative">
            {/* Scrollable Chat */}
            <div
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto custom-scrollbar px-3 py-2 space-y-3 relative"
              style={{ maxHeight: "750px" }} // ✅ Ensure fixed height
            >
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${
                    msg.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  {/* Render Message Types */}
                  {msg.type === "gift" ? (
                    <div className="bg-pink-500/20 border border-pink-400 px-4 py-2 rounded-xl text-pink-200 text-sm max-w-[80%] animate-bounce">
                      <div className="flex items-center gap-2">
                        <img
                          src={msg.giftImage}
                          alt={msg.giftName}
                          className="w-10 h-10 rounded shadow-lg"
                        />
                        <div>
                          <p>
                            🎁 <b>{msg.giftName}</b>{" "}
                            <span className="text-xs">
                              (💎 {msg.giftPrice})
                            </span>
                          </p>
                          <p className="text-xs opacity-80">
                            {msg.sender === "me"
                              ? "You sent this gift"
                              : "You received this gift"}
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
                    <div className="bg-purple-800/30 px-3 py-2 rounded-2xl text-white text-sm max-w-[80%] shadow-sm">
                      {msg.text}
                    </div>
                  )}
                </div>
              ))}

              {/* Scroll End Marker */}
              <div ref={messagesEndRef} />
            </div>

            {/* ⬇️ Scroll to Bottom Button (Visible only if user scrolls up) */}
            {!isNearBottom && (
              <button
                onClick={scrollToBottom}
                className="absolute bottom-4 right-4 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-full shadow-lg"
              >
                ⬇️ Scroll to Bottom
              </button>
            )}
          </div>

          {/* Message Input */}
          <div className="relative mt-3">
            {user ? (
              // ✅ Logged-in Chat Input
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Say something..."
                  onKeyDown={handleSendMessage}
                  className="flex-1 px-3 py-2 rounded-full bg-purple-900/60 text-white text-sm border border-purple-600 focus:outline-none"
                />
                
              </div>
            ) : (
              // 🚫 Disabled Input (Login Required)
              <div className="relative flex items-center">
                <input
                  type="text"
                  value=""
                  placeholder="Login to send a message"
                  disabled
                  className="flex-1 px-3 py-2 rounded-full bg-purple-900/40 text-gray-400 text-sm border border-purple-600 cursor-not-allowed"
                />
                <span
                  onClick={() => setShowLogin(true)} // ✅ Opens login popup
                  className="absolute right-4 text-blue-400 cursor-pointer hover:underline text-sm"
                >
                  Login
                </span>
              </div>
            )}
          </div>
        </div>
        {/* ✅ MIDDLE: Host Video or TUICallKit */}
        <div className="flex-[1.5] bg-black/50 rounded-2xl relative overflow-hidden">
          {showCallUI ? (
            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black">
              {/* 📹 Live Video Background */}
              <div
                id="remote-videos"
                className="absolute inset-0 w-full h-full flex justify-center items-center bg-black"
              ></div>
              <div className="absolute top-2 right-2 bg-black/70 text-white px-3 py-1 rounded-lg">
                {callDuration}
              </div>
              {/* 🖼 Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60"></div>

              {/* 🔝 Top Host Info */}
              <div className="absolute top-4 left-4 flex items-center bg-black/50 backdrop-blur-md rounded-full px-3 py-2 gap-2 shadow-lg">
                {/* Host Avatar */}
                <img
                  src={host.profile_photo}
                  alt={host.name}
                  className="w-8 h-8 rounded-full border-2 border-white"
                />

                {/* Host Details */}
                <div className="flex flex-col leading-tight">
                  <span className="text-white text-sm font-semibold">
                    {host.name}
                  </span>
                  <span className="text-gray-300 text-xs">
                    {host.country_flag} {host.country_name} | Lv.5
                  </span>
                </div>

                {/* Follow/Unfollow Button */}
                <button
                  onClick={() => handleToggleFollow(host.unique_id)}
                  className={`ml-2 ${
                    isFollowing
                      ? "bg-green-500 hover:bg-green-600"
                      : "bg-pink-500 hover:bg-pink-600"
                  } text-white rounded-full p-1 flex items-center justify-center shadow-md transition-transform transform hover:scale-110`}
                  title={isFollowing ? "Following" : "Follow"}
                >
                  {isFollowing ? (
                    // ✅ Following icon
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ) : (
                    // ➕ Follow icon
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                  )}
                </button>
              </div>

              {/* 📌 Local Video */}
              <div
                id="local-video"
                className="absolute bottom-24 right-4 w-28 h-40 rounded-xl overflow-hidden shadow-lg border-2 border-white"
              ></div>

              {/* 🔘 Bottom Controls */}
              <div className="absolute bottom-4 w-full flex items-center justify-center gap-6">
                <button
                  onClick={handleExitRoom}
                  className="w-14 h-14 bg-red-600 rounded-full flex items-center justify-center text-white text-2xl shadow-lg hover:bg-red-700"
                >
                  📞
                </button>
                <button
                  onClick={toggleMic}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-xl shadow-lg ${
                    isMicOn
                      ? "bg-gray-800 hover:bg-gray-700"
                      : "bg-yellow-600 hover:bg-yellow-500"
                  }`}
                >
                  {isMicOn ? "🎤" : "🔇"}
                </button>
                <button
                  onClick={toggleCamera}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-xl shadow-lg ${
                    isCameraOn
                      ? "bg-gray-800 hover:bg-gray-700"
                      : "bg-yellow-600 hover:bg-yellow-500"
                  }`}
                >
                  {isCameraOn ? "📷" : "🚫"}
                </button>
              </div>

              {/* 🎁 Gift Queue Banners */}
              <div className="absolute top-20 left-4 z-50 flex flex-col gap-2">
                {giftQueue.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 100 }}
                    transition={{ duration: 0.4 }}
                    className="flex items-center bg-purple-700/90 text-white px-4 py-2 rounded-lg shadow-lg"
                    style={{ transform: `translateY(${idx * 60}px)` }}
                  >
                    {/* {item.image ? (
        <img
          src={item.image}
          alt={item.gift.name}
          className="w-8 h-8 object-contain rounded-full mr-2"
        />
      ) : (
        <span className="mr-2 text-xl">{item.emoji}</span>
      )} */}
                    <img
          src={item.emoji}
          alt={item.gift.name}
          className="w-8 h-8 object-contain rounded-full mr-2"
        />
                    <span>{item.text}</span>
                  </motion.div>
                ))}
              </div>

              {/* 🎊 Floating Emojis */}
              {reactions.map((r) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 1, y: 0, scale: 1 }}
                  animate={{ opacity: 0, y: -200, scale: 1.8 }}
                  transition={{ duration: 2 }}
                  className="absolute bottom-10 text-4xl"
                  style={{ left: `${r.left}%` }}
                >
                  {r.emoji}
                </motion.div>
              ))}

              {/* 🎨 Gift Animations (Car, Bouquet, etc.) */}
              {giftAnimations.map((ga) => (
                <AnimatePresence key={ga.id}>
                  {ga.gift === "car" && (
                    <motion.div
                      initial={{ x: "-100%" }}
                      animate={{ x: "120%" }}
                      transition={{ duration: 3 }}
                      className="absolute bottom-10 text-6xl"
                    >
                      🚗
                    </motion.div>
                  )}
                  {ga.gift === "bouquet" && (
                    <motion.div
                      initial={{ y: 300, opacity: 0 }}
                      animate={{ y: 50, opacity: 1 }}
                      transition={{ duration: 2 }}
                      className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-6xl"
                    >
                      💐
                    </motion.div>
                  )}
                  {ga.gift === "kiss" && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 2, opacity: 0 }}
                      transition={{ duration: 1.8 }}
                      className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-6xl"
                    >
                      💋
                    </motion.div>
                  )}
                  {ga.gift === "star" && (
                    <motion.div
                      initial={{ rotate: 0, scale: 0 }}
                      animate={{ rotate: 360, scale: 2, opacity: 0 }}
                      transition={{ duration: 2 }}
                      className="absolute top-1/3 left-1/2 transform -translate-x-1/2 text-6xl"
                    >
                      ⭐
                    </motion.div>
                  )}
                </AnimatePresence>
              ))}
            </div>
          ) : (
            // PRE-CALL UI
            <div className="w-full h-full flex flex-col items-center justify-center">
              <img
                src={host.profile_photo}
                alt={host.name}
                className="w-48 h-48 rounded-full border-4 border-purple-400 shadow-lg"
              />
              <h2 className="text-white text-2xl mt-4">{host.name}</h2>
              {user ? (
                <button
                  onClick={() => startCall(host.unique_id)}
                  className="mt-6 px-6 py-2 bg-green-500 hover:bg-green-600 rounded-full text-white text-lg shadow-md z-[999]"
                >
                  📞 Call Now
                </button>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className="mt-6 px-6 py-2 bg-green-500 hover:bg-green-600 rounded-full text-white text-lg shadow-md z-[999]"
                >
                  📞 Call Now
                </button>
              )}
            </div>
          )}

          {/* Floating Emojis */}
          {reactions.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 1, y: 0, scale: 1 }}
              animate={{ opacity: 0, y: -200, scale: 1.8 }}
              transition={{ duration: 2 }}
              className="absolute bottom-10 text-4xl"
              style={{ left: `${r.left}%` }}
            >
              {r.emoji}
            </motion.div>
          ))}

          {/* Gift Animations */}
          {giftAnimations.map((ga) => (
            <AnimatePresence key={ga.id}>
              {ga.gift === "car" && (
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: "120%" }}
                  transition={{ duration: 3 }}
                  className="absolute bottom-10 text-6xl"
                >
                  🚗
                </motion.div>
              )}
              {ga.gift === "bouquet" && (
                <motion.div
                  initial={{ y: 300, opacity: 0 }}
                  animate={{ y: 50, opacity: 1 }}
                  transition={{ duration: 2 }}
                  className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-6xl"
                >
                  💐
                </motion.div>
              )}
              {ga.gift === "kiss" && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 1.8 }}
                  className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-6xl"
                >
                  💋
                </motion.div>
              )}
              {ga.gift === "star" && (
                <motion.div
                  initial={{ rotate: 0, scale: 0 }}
                  animate={{ rotate: 360, scale: 2, opacity: 0 }}
                  transition={{ duration: 2 }}
                  className="absolute top-1/3 left-1/2 transform -translate-x-1/2 text-6xl"
                >
                  ⭐
                </motion.div>
              )}
            </AnimatePresence>
          ))}

          {/* HOST PROFILE OVERLAY */}
          {!showCallUI ? (
            <div className="absolute top-4 left-4 flex items-center bg-black/50 backdrop-blur-md rounded-full px-3 py-2 gap-2 shadow-lg">
              {/* Host Avatar */}
              <img
                src={host.profile_photo}
                alt={host.name}
                className="w-8 h-8 rounded-full border-2 border-white"
              />

              {/* Host Details */}
              <div className="flex flex-col leading-tight">
                <span className="text-white text-sm font-semibold">
                  {host.name}
                </span>
                <span className="text-gray-300 text-xs">
                  {host.country_flag} {host.country_name} | Lv.5
                </span>
              </div>

              {/* Follow/Unfollow Button */}
              <button
                onClick={() => handleToggleFollow(host.unique_id)}
                className={`ml-2 ${
                  isFollowing
                    ? "bg-green-500 hover:bg-green-600"
                    : "bg-pink-500 hover:bg-pink-600"
                } text-white rounded-full p-1 flex items-center justify-center shadow-md transition-transform transform hover:scale-110`}
                title={isFollowing ? "Following" : "Follow"}
              >
                {isFollowing ? (
                  // ✅ Following icon
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  // ➕ Follow icon
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                )}
              </button>
            </div>
          ) : null}
        </div>

        {/* ✅ RIGHT: Gifts Panel */}
        <div className="w-1/4 bg-black/30 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="bg-yellow-500/10 border border-yellow-400 rounded-lg px-4 py-2 text-yellow-300 font-medium flex items-center justify-between">
              <span>💎 {rechargeBalance}</span>
              {user ? (
                <button
                  onClick={() => setShowTopUp(true)}
                  className="bg-yellow-500 px-3 py-1 rounded-lg text-black font-semibold hover:bg-yellow-400"
                >
                  + Top Up
                </button>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className="bg-blue-600 px-3 py-1 rounded-lg text-white font-semibold"
                >
                  Login
                </button>
              )}
            </div>
            {!user && (
              <p className="text-white text-sm mt-3">
                Login to view gifts and recharge options
              </p>
            )}
          </div>

          {user && (
            <div className="flex-1 flex flex-col justify-end mt-4">
              {loadingGifts ? (
                <div className="flex justify-center items-center h-full">
                  <div className="w-6 h-6 border-4 border-purple-400 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {/* Gift Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {displayedGifts.map((gift) => (
                      <button
                        key={gift.id}
                        onClick={() =>
                          handleSendGift(
                            gift,
                            selectedQuantity,
                            showCallUI ? "call_gift" : "message_gift"
                          )
                        }
                        className="flex flex-col items-center bg-purple-800/40 border border-purple-600 rounded-xl p-3 hover:bg-purple-700/60 transition shadow-md"
                      >
                        {/* Gift Image */}
                        <img
                          src={gift.icon}
                          alt={gift.name}
                          className="w-14 h-14 object-contain mb-2 drop-shadow-lg"
                        />

                        {/* Gift Name */}
                        <span className="text-white text-sm font-medium">
                          {gift.name}
                        </span>

                        {/* Gift Price */}
                        <div className="text-xs text-pink-300 mt-1">
                          💎 {gift.price}
                        </div>

                        {/* Quantity Info */}
                        <div className="mt-1 text-[11px] text-gray-300 italic">
                          Send {selectedQuantity}x
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Quantity Selector */}
                  <div className="flex justify-center gap-2 mt-3">
                    {[1, 5, 10].map((qty) => (
                      <button
                        key={qty}
                        onClick={() => setSelectedQuantity(qty)}
                        className={`px-4 py-2 rounded-lg text-white font-semibold transition ${
                          selectedQuantity === qty
                            ? "bg-purple-600"
                            : "bg-gray-700 hover:bg-gray-600"
                        }`}
                      >
                        {qty}x
                      </button>
                    ))}
                  </div>

                  {/* Pagination Buttons */}
                  <div className="flex justify-center gap-2 mt-3">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                      disabled={currentPage === 0}
                      className="w-8 h-8 rounded-full bg-purple-800/50 text-white disabled:opacity-30"
                    >
                      ⬆️
                    </button>
                    <button
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages - 1, p + 1))
                      }
                      disabled={currentPage === totalPages - 1}
                      className="w-8 h-8 rounded-full bg-purple-800/50 text-white disabled:opacity-30"
                    >
                      ⬇️
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ✅ Login Popup */}
      <LoginPopup isOpen={showLogin} onClose={() => setShowLogin(false)} />

      {/* ✅ Top-Up Panel */}
      <AnimatePresence>
        {showTopUp && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="fixed top-20 right-0 w-[360px] h-[80vh] bg-gradient-to-b from-purple-600 to-pink-500 rounded-l-2xl shadow-2xl p-5 z-50"
          >
            <div className="flex justify-between items-center mb-4 text-white">
              <h2 className="text-lg font-bold">My Diamonds 💎</h2>
              <button
                onClick={() => setShowTopUp(false)}
                className="text-white/80 hover:text-white"
              >
                ✕
              </button>
            </div>
            {loadingRecharge ? (
              <div className="flex justify-center items-center h-[60vh]">
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 overflow-y-auto max-h-[65vh]">
                {rechargePlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="bg-white/20 rounded-lg text-white p-3 text-center hover:bg-white/30 cursor-pointer"
                  >
                    <div className="text-sm">
                      💎 {plan.coins.toLocaleString()}
                    </div>
                    <div className="font-semibold">{plan.amount}</div>
                    {plan?.bonus && (
                      <span className="text-green-300 text-xs">
                        {plan.bonus}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Toast UI */}

      {/* {toastMessage && ( */}
      <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 space-y-2 w-full max-w-sm">
        {toastQueue.map((toast, index) => (
          <div
            key={index}
            className={`px-4 py-2 rounded-lg shadow-lg animate-fade-in-out text-white text-center ${
              toast.type === "success"
                ? "bg-green-500"
                : toast.type === "error"
                ? "bg-red-500"
                : toast.type === "warning"
                ? "bg-yellow-500 text-black"
                : "bg-blue-500"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
      {/* )} */}
    </div>
  );
}
