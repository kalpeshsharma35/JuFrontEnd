import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";
import TencentCloudChat, { Chat } from "@tencentcloud/chat";
import { useWallet } from "./WalletContext";
import { useAuth } from "@/hooks/useAuth";
import TIMUploadPlugin from "tim-upload-plugin";
import axiosInstance from "@/components/utils/axios";
import { useNavigate } from "react-router-dom";
import AppDownloadPopup from "@/pages/AppDownloadPopup";
import { useUserStatus } from "@/hooks/useUserStatus";
import { ref, set } from "firebase/database";
import { db } from "@/firebase";

// ✅ Import TRTC wrapper
import { initTRTC, onTrtcEvent } from "./TrtcContext";

type Host = {
  unique_id: string | number;
  name?: string;
  call_rate?: number;
  profile_photo?: string;
};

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

interface CallContextType {
  startCall: (hostData: any, onSuccess?: () => void) => Promise<void>;
  handleExitRoom: () => Promise<void>;
  toggleMic: () => Promise<void>;
  toggleCamera: () => Promise<void>;
  showCallUI: boolean;
  callDuration: string;
  showTimer: boolean;
  trtcInstance: any;
  hostData: Host | null;
  isMicOn: boolean;
  isCameraOn: boolean;
  handleSendGift: (
    gift: any,
    quantity?: number,
    giftType?: "call_gift" | "message_gift",
    targetId?: string | number
  ) => Promise<void>;
  handleSendMessage: (
    message: string,
    targetId?: string | number
  ) => Promise<void>;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

const CallContext = createContext<CallContextType | undefined>(undefined);

export const CallProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { rechargeBalance, refreshWallet, deductRecharge } = useWallet();
  const { user } = useAuth();
  const userRef = useRef(user);
  const chatRef = useRef<Chat | null>(null);
  const [showAppPopup, setShowAppPopup] = useState(false);
  const [trtcInstance, setTrtcInstance] = useState<any>(null);
  const [showCallUI, setShowCallUI] = useState(false);
  const [callStartTime, setCallStartTime] = useState<number | null>(null);
  const [callDuration, setCallDuration] = useState("00:00");
  const [showTimer, setShowTimer] = useState(false);
  const [userSig, setUserSig] = useState<string | null>(null);
  const [sdkAppId, setSdkAppId] = useState<number | null>(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [hostData, setHostData] = useState<Host | null>(null);
  const [popupReason, setPopupReason] = useState<
    "permission-denied" | "normal"
  >("normal");
  const inviteRef = useRef<string | null>(null);
  const navigate = useNavigate();
  useUserStatus(user?.unique_id, user?.name);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [toastQueue, setToastQueue] = useState<
  { message: string; type: "success" | "error" | "warning" | "info" }[]
>([]);
  // ✅ Timer effect
  useEffect(() => {
    if (!callStartTime) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = Math.floor((now - callStartTime) / 1000);
      const minutes = String(Math.floor(diff / 60)).padStart(2, "0");
      const seconds = String(diff % 60).padStart(2, "0");
      setCallDuration(`${minutes}:${seconds}`);
    }, 1000);
    return () => clearInterval(interval);
  }, [callStartTime]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // ✅ Fetch UserSig on mount
  useEffect(() => {
    const fetchUserSig = async () => {
      if (!user) return;
      try {
        const res = await axiosInstance.post("/tencent/generate-user-sig", {
          userId: user.unique_id,
        });
        setSdkAppId(res.data.data.sdkAppId);
        setUserSig(res.data.data.userSig);
      } catch (err) {
        console.error("Failed to fetch userSig:", err);
      }
    };
    fetchUserSig();
  }, [user]);
  const showToast = (
    message: string,
    type: "success" | "error" | "warning" | "info" = "info"
  ) => {
    setToastQueue((prev) => [...prev, { message, type }]);
    setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3000);
  };
  // ✅ Initialize TRTC instance once SDKAppId & userSig available
  useEffect(() => {
    if (!sdkAppId || !userSig || !user) return;

    const trtc = initTRTC(sdkAppId, user.unique_id, userSig);
    setTrtcInstance(trtc);

    // ✅ Subscribe to TRTC events from wrapper
    onTrtcEvent(
      "remote-video",
      ({ userId, streamType }: { userId: string; streamType: string }) => {
        console.log("🎥 Remote video available:", userId);
        setShowTimer(true);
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
      }
    );

    onTrtcEvent("remote-exit", ({ userId }: { userId: string }) => {
      console.log("🚪 Remote user left:", userId);
      const videoElement = document.getElementById(`${userId}_main`);
      if (videoElement) videoElement.remove();
      setShowCallUI(false);
      setCallStartTime(null);
      setCallDuration("00:00");
    });

    onTrtcEvent("kicked-out", (error: { reason: any }) => {
      console.error("🚨 Kicked out:", error.reason);
      setShowCallUI(false);
    });

    onTrtcEvent(
      "volume",
      ({
        isMe,
        userId,
        volume,
      }: {
        isMe: boolean;
        userId: string;
        volume: number;
      }) => {
        if (isMe) {
          console.log("🎤 My volume:", volume);
        } else {
          console.log(`🔊 User ${userId} volume:`, volume);
        }
      }
    );
  }, [sdkAppId, userSig, user]);

  // 🔹 Mic toggle
  const toggleMic = async () => {
    if (!trtcInstance) return;
    if (isMicOn) await trtcInstance.stopLocalAudio();
    else await trtcInstance.startLocalAudio();
    setIsMicOn(!isMicOn);
  };

  // 🔹 Camera toggle
  const toggleCamera = async () => {
    if (!trtcInstance) return;
    if (isCameraOn) await trtcInstance.stopLocalVideo();
    else await trtcInstance.startLocalVideo({ view: "local-video" });
    setIsCameraOn(!isCameraOn);
  };

  // 🔹 Start Call (clean version using TRTC wrapper)
  const startCall = async (hostData: any, onSuccess?: () => void) => {
    console.log("userdata", user);
    setHostData(hostData);

    // 1️⃣ Request camera & mic permissions
    try {
      const localStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      showToast("✅ Camera and microphone enabled", "success");

      const localVideo = document.getElementById(
        "local-video"
      ) as HTMLVideoElement;
      if (localVideo) localVideo.srcObject = localStream;
    } catch (err) {
      console.error("❌ Camera/mic permission denied:", err);
      showToast("❌ Please allow camera and microphone", "error");
      setPopupReason("permission-denied");
      setShowAppPopup(true);
      return;
    }

    // 2️⃣ Fetch hostSig (needed for host to join)
    let hostSig: string;
    try {
      const res = await axiosInstance.post("/tencent/generate-user-sig", {
        userId: hostData.unique_id,
      });
      hostSig = res.data.data.userSig;
      console.log("Host userSig:", hostSig);
    } catch (err) {
      console.error("❌ Call start error:", err);
      showToast("Failed to start call.");
      return;
    }

    if (!user || !chatRef.current) {
      console.warn("Chat not initialized or user missing!");
      return;
    }

    // 3️⃣ Wallet check
    if (rechargeBalance === 0) await refreshWallet();
    if (rechargeBalance < hostData.call_rate) {
      showToast("💎 You don't have enough coins to start this call.", "error");
      return;
    }

    try {
      // 4️⃣ Check host online status
      const status = await chatRef.current.getUserStatus({
        userIDList: [hostData.unique_id],
      });
      const hostStatus = status.data.successUserList[0];
      if (hostStatus.statusType !== TencentCloudChat.TYPES.USER_STATUS_ONLINE) {
        showToast("Host is offline or busy", "error");
        return;
      }

      // Set myself to busy
      const userStatusRef = ref(db, `userstatus/${user.unique_id}`);
      set(userStatusRef, { Name: user.name, status: "Busy" });

      // 5️⃣ Send invite
      const inviteResponse = await chatRef.current.invite({
        userID: hostData.unique_id,
        data: JSON.stringify({
          operationType: "videoCallInvitation",
          userId: user.unique_id,
          name: user.name,
          profilePhoto: user.profile_photo,
          callRate: hostData.call_rate,
        }),
        timeout: 25,
        onlineUserOnly: true,
      });
      inviteRef.current = inviteResponse.inviteID;

      // 6️⃣ Show UI
      setShowCallUI(true);

      // 7️⃣ Initialize TRTC with wrapper (instead of TRTC.create())
      const trtc = initTRTC(sdkAppId!, user.unique_id, userSig!);
      setTrtcInstance(trtc);

      // 8️⃣ Enter TRTC room using inviteId as strRoomId
      await trtc.enterRoom({
        sdkAppId: sdkAppId!,
        userId: user.unique_id, // ✅ caller joins with their own ID
        userSig: userSig!,
        strRoomId: inviteResponse.inviteID, // use inviteID as shared roomId
      });

      // Start local audio immediately
      await trtc.startLocalAudio();

      // 9️⃣ Deduct coins for first minute
      deductRecharge(hostData.call_rate);

      // 🔟 Navigate to call UI
      onSuccess?.();
      navigate(`/videocall/${hostData.unique_id}`, { state: hostData });
    } catch (err) {
      console.error("❌ Call failed:", err);
      showToast("Call failed. Please try again.", "error");
    }
  };

  const handleExitRoom = async () => {
    if (!trtcInstance) return;
    try {
      await trtcInstance.stopLocalAudio();
      await trtcInstance.stopLocalVideo();
      await trtcInstance.exitRoom();
      setShowCallUI(false);
      setCallStartTime(null);
    } catch (err) {
      console.error("Failed to exit room:", err);
    }
  };

  return (
    <CallContext.Provider
      value={{
        startCall,
        handleExitRoom,
        toggleMic,
        toggleCamera,
        showCallUI,
        callDuration,
        showTimer,
        trtcInstance,
        hostData,
        isMicOn,
        isCameraOn,
        handleSendGift: async () => {}, // 🔹 keep your gift fn here
        handleSendMessage: async () => {}, // 🔹 keep your message fn here
        messages,
        setMessages,
      }}
    >
      {children}
      <AppDownloadPopup isOpen={false} onClose={() => {}} reason="normal" />
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) throw new Error("useCall must be used within CallProvider");
  return context;
};
