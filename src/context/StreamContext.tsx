import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
} from "react";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/context/WalletContext";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import TencentCloudChat, { Chat } from "@tencentcloud/chat";
import TIMUploadPlugin from "tim-upload-plugin";
import { initTRTC, onTrtcEvent } from "./TrtcContext";
import {
  fetchMainHostData,
  subscribeMainHostData,
  subscribeToUser,
} from "@/firebase"; // your firebase helper
import TRTC from "trtc-sdk-v5";
import {
  fetchHost,
  fetchUserSig,
  fetchGifts,
  fetchRechargePlans,
  sendGiftApi,
  Gift,
  RechargePlan,
  followApi,
  BlastGift,
} from "@/services/streamService";
import { Coins } from "lucide-react";

// -------------------
// Types
// -------------------
type ChatMessage =
  | { type: "text"; text: string; sender: string }
  | {
      type: "gift";
      giftName: string;
      giftImage: string;
      giftPrice: number;
      sender: string;
    };
interface Host {
  id: string;
  name: string;
  unique_id: string;
  roomId: string; // <-- comes from API
  avatar?: string;
  profile_photo?: string;
  viewers: number;
  status?: "online" | "offline"; // optional, if you want to show online/offline status
  [key: string]: any; // allow other properties
}
interface StreamContextType {
  host: Host | null;
  userSig: string | null;
  hostSig: string | null;
  sdkAppId: number | null;
  messages: ChatMessage[];
  cdnPullUrl: string | null;
  sendRoomMessage: (text: string) => Promise<void>;
  handleSendGift: (
    gift: Gift,
    quantity?: number,
    giftType?: "stream_gift"
  ) => Promise<void>;
  joinGroup: (groupId: string) => Promise<void>;
  handleExitRoom: () => Promise<void>;
  showToast: (
    msg: string,
    type?: "success" | "error" | "warning" | "info"
  ) => void;
  gifts: Gift[];
  blastGifts: BlastGift[];
  rechargePlans: RechargePlan[];
  isLoading: boolean;
  showCallUI: boolean;
  setShowCallUI: React.Dispatch<React.SetStateAction<boolean>>;
  toastQueue: {
    message: string;
    type: "success" | "error" | "warning" | "info";
  }[];
  hostStatus: "Live" | "Offline" | "Online";
  onlineCount: number;
  memberList: any;
  handleFollow: (uniqueId: string) => Promise<boolean>; // 👈 ADD THIS
  micUsers: {
    id: string;
    name: string;
    photo: string;
    isMute?: boolean;
    isSpeaking?: boolean; // added for speaking state
    volume?: number;
  }[];
  setMicUsers: any;
}

const StreamContext = createContext<StreamContextType | undefined>(undefined);

export const StreamProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { hostId } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const { rechargeBalance, refreshWallet, deductRecharge } = useWallet();
  const navigate = useNavigate();
  const [hostStatus, setHostStatus] = useState<"Live" | "Offline" | "Online">(
    "Live"
  );
  // ------------------- State -------------------
  const [sdkAppId, setSdkAppId] = useState<number | null>(null);
  const [cdnPullUrl, setCdnPullUrl] = useState<string | null>(null);
  const [userSig, setUserSig] = useState<string | null>(null);
  const [hostSig, setHostSig] = useState<string | null>(null);
  const [host, setHost] = useState<any>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [blastGifts, setBlastGifts] = useState<BlastGift[]>([]);
  const [rechargePlans, setRechargePlans] = useState<RechargePlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCallUI, setShowCallUI] = useState(false);
  const [toastQueue, setToastQueue] = useState<
    { message: string; type: "success" | "error" | "warning" | "info" }[]
  >([]);
  const [onlineCount, setOnlineCount] = useState<number>(0); // 👈 add this
  const [memberList, setMemberList] = useState<any[] | null>(null);
  // ------------------- Refs -------------------
  const chatRef = useRef<Chat | null>(null);
  const trtcInstance = useRef<any>(null);
  const [volumes, setVolumes] = useState<Record<string, number>>({});
  const [micUsers, setMicUsers] = useState<
    { id: string; name: string; photo: string }[]
  >([]);
  const joinedGroupRef = useRef<string | null>(null);
  // ------------------- Toast -------------------
  const showToast = (
    message: string,
    type: "success" | "error" | "warning" | "info" = "info"
  ) => {
    setToastQueue((prev) => [...prev, { message, type }]);
    setTimeout(() => setToastQueue((prev) => prev.slice(1)), 3000);
  };
  useEffect(() => {
    if (!host?.unique_id) return;
    const unsubscribeMainHostData = subscribeMainHostData(
      host.unique_id,
      (data) => {
        if (!data) return;
        // setMainHost(data.mainHost);
        setMicUsers(data.micUsers);
      }
    );
    fetchMainHostData(host.unique_id).then((data) => {
      if (!data) return;
      console.log("Main host + mic users:", data);
      // setMainHost(data.mainHost);   // { id, name }
      setMicUsers(data.micUsers); // array of co-hosts sorted by micNo
    });
    console.log("host.unique_id", host.unique_id);
    // Subscribe to host status in Firebase
    const unsubscribe = subscribeToUser(host.unique_id, (data) => {
      console.log("dataasfdsfdsafsdf", data);
      const status = data?.status || "offline";
      setHostStatus(status);
      console.log("Host status updated:", status);
      if (typeof status !== "string" || status.toLowerCase() !== "live") {
        showToast("Host is not online", "info");
        // Exit TRTC if currently connected
        handleExitRoom();
      }
    });
    return () => {
      unsubscribeMainHostData();
      unsubscribe(); // cleanup on unmount
    };
  }, [host]);

  useEffect(() => {
    console.log(
      "I am here in this sdkAppId",
      sdkAppId,
      "userSig",
      userSig,
      "user",
      user
    );
    if (!sdkAppId || !userSig || !user?.unique_id) return; // 🚨 don’t run yet

    console.log("✅ Init TRTC with:", {
      sdkAppId,
      userId: user.unique_id,
      userSig,
    });

    const client = initTRTC(sdkAppId, user.unique_id, userSig);

    onTrtcEvent(
      "volume",
      (data: { isMe: boolean; userId: string; volume: number }[]) => {
        // console.log("🎤 Volume event:", data);

        const updated: Record<string, number> = {};
        data.forEach(({ isMe, userId, volume }) => {
          const key = isMe ? "me" : userId;
          updated[key] = volume;
        });

        setVolumes((prev) => ({ ...prev, ...updated }));
      }
    );

    return () => {
      setVolumes({});
    };
  }, [sdkAppId, userSig, user?.unique_id]);

  // ------------------- Fetch Host -------------------
  useEffect(() => {
    const loadHost = async () => {
      try {
        const data = await fetchHost(hostId as string);
        setHost(data);
        // auto join group if host has one
        if (data?.group_id) {
          await joinGroup(data.group_id);
        }
      } catch (err: any) {
        showToast(err?.message || "Failed to fetch host", "error");
      }
    };
    loadHost();
  }, [hostId]);

  // ------------------- UserSig & HostSig -------------------
  useEffect(() => {
    const loadUserSig = async () => {
      if (!user) return;
      try {
        const data = await fetchUserSig(user.unique_id);
        console.log("data.sdkAppId", data.sdkAppId);
        setSdkAppId(data.sdkAppId);
        setUserSig(data.userSig);
        setCdnPullUrl(data.cdnPullUrl);
      } catch (err: any) {
        showToast(err?.message || "Failed to fetch userSig", "error");
      }
    };
    loadUserSig();
  }, [user]);

  useEffect(() => {
    const loadHostSig = async () => {
      if (!host) return;
      try {
        const data = await fetchUserSig(host.unique_id);
        setHostSig(data.userSig);
      } catch (err: any) {
        showToast(err?.message || "Failed to fetch hostSig", "error");
      }
    };
    loadHostSig();
  }, [host]);

  // ------------------- Tencent Chat -------------------
  useEffect(() => {
    if (!sdkAppId || !userSig || !user) return;

    const chatInstance = TencentCloudChat.create({ SDKAppID: sdkAppId });
    chatInstance.setLogLevel(0);
    chatInstance.registerPlugin({ "tim-upload-plugin": TIMUploadPlugin });

    const initChat = async () => {
      try {
        await chatInstance.login({ userID: user.unique_id, userSig });
        chatRef.current = chatInstance;

        chatInstance.on(
          TencentCloudChat.EVENT.MESSAGE_RECEIVED,
          (event: any) => {
            console.log("📩 New messages received:", event.data);
            event.data.forEach((message: any) => {
              console.log("📩 Processing message:", message.type);
              console.log(
                "📩 TencentCloudChat.TYPES.MSG_TEXT:",
                TencentCloudChat.TYPES.MSG_TEXT
              );
              if (message.payload?.data) {
                try {
                  const payload = JSON.parse(message.payload.data);
                  console.log("actionType:", payload.actionType);
                } catch (err) {
                  console.error(
                    "❌ Failed to parse payload.data",
                    err,
                    message.payload.data
                  );
                }
              }
              if (message.type === TencentCloudChat.TYPES.MSG_TEXT) {
                try {
                  const parsed = JSON.parse(message.payload.text);
                  console.log("Parsed message:", parsed.operationType);
                  if (parsed.operationType === "roomMessage") {
                    setMessages((prev) => [
                      ...prev,
                      {
                        type: "text",
                        text: parsed.userMessage,
                        sender: parsed.userName,
                      },
                    ]);
                  }
                  if (parsed.operationType === "roomGift") {
                    const quantity = parsed.quantity || 1;

                    setMessages((prev) => [
                      ...prev,
                      {
                        type: "gift",
                        sender: parsed.userName,
                        giftName: parsed.giftName,
                        giftImage: parsed.giftImage,
                        giftPrice: parsed.giftAmount,
                        totalCoins: parsed.giftAmount * quantity,
                      },
                    ]);
                    console.log("Adding blast gift message:", message);

                    setBlastGifts((prev) => [
                      {
                        id: parsed.giftId ?? Date.now(),
                        name: parsed.giftName,
                        icon: parsed.giftImage,
                        price: parsed.giftAmount,
                        quantity: parsed.giftAmount ? parsed.giftAmount : 1,
                        totalCoins: parsed.giftAmount * quantity,
                      },
                      ...prev, // newest first
                    ]);
                    
                  }
                  if (parsed.operationType === "micRequestAccepted") {
                    console.log(
                      "new user joined",
                      parsed.userId,
                      parsed.userName,
                      parsed.userProfilePhoto
                    );
                    setMicUsers((prev) => {
                      // avoid duplicates
                      if (prev.find((u) => u.id === parsed.userId)) return prev;
                      return [
                        ...prev,
                        {
                          id: parsed.userId,
                          name: parsed.userName,
                          photo: parsed.userProfilePhoto,
                        },
                      ];
                    });
                  }
                  if (parsed.operationType === "removeMicUser") {
                    console.log("removing user", parsed.userId);

                    setMicUsers((prev) =>
                      prev.filter((u) => u.id !== parsed.userId)
                    );
                  }
                  if (parsed.operationType === "micOperation") {
                    setMicUsers((prev) =>
                      prev.map((u) =>
                        u.id === parsed.userId
                          ? { ...u, isMute: parsed.isMute }
                          : u
                      )
                    );
                  }
                } catch {
                  setMessages((prev) => [
                    ...prev,
                    {
                      type: "text",
                      text: message.payload.text,
                      sender: "other",
                    },
                  ]);
                }
              }
            });
          }
        );
      } catch (err: any) {
        showToast(err?.message || "Chat login error", "error");
      }
    };

    initChat();
    return () => {
      chatInstance.logout();
      chatRef.current = null;
    };
  }, [sdkAppId, userSig, user]);

  // ------------------- Gifts & Recharge Plans -------------------
  useEffect(() => {
    const loadData = async () => {
      try {
        const [giftData, planData] = await Promise.all([
          fetchGifts(),
          fetchRechargePlans(),
        ]);
        setGifts(giftData);
        setRechargePlans(planData);
      } catch (err: any) {
        showToast(
          err?.message || "Failed to fetch gifts/recharge plans",
          "error"
        );
      }
    };
    loadData();
  }, []);

  // ------------------- Functions -------------------
  const sendMessage = async (
    text: string,
    operationType: string,
    groupID?: string
  ) => {
    const targetGroup = groupID || host?.group_id;
    if (!chatRef.current || !targetGroup) return;

    // ✅ Check if group is already joined
    if (joinedGroupRef.current !== targetGroup) {
      try {
        // silently join group without sending join message or toast
        await chatRef.current.joinGroup({ groupID: targetGroup });
        joinedGroupRef.current = targetGroup;
        console.log(`Silently joined group ${targetGroup}`);
      } catch (err: any) {
        console.error("Failed to silently join group:", err);
        showToast("Failed to join chat group", "error");
        return;
      }
    }

    // create and send the message
    const msg = chatRef.current.createTextMessage({
      to: targetGroup,
      conversationType: TencentCloudChat.TYPES.CONV_GROUP,
      payload: {
        text: JSON.stringify({
          operationType,
          userName: user?.name,
          userMessage: text,
          userProfilePhoto: user?.profile_photo || "",
          groupId: targetGroup,
          userId: user?.unique_id || "",
          userLevel: user?.level || 0,
          giftName: "",
          giftAmount: "",
          isMute: false,
        }),
      },
    });

    await chatRef.current.sendMessage(msg);

    // update local message state
    setMessages((prev) => [...prev, { type: "text", text, sender: user.name }]);
  };

  const getGroupOnlineMemberCount = async () => {
    if (!chatRef.current || !host?.group_id) return;
    try {
      console.log(
        "getGroupOnlineMemberCount called with group_id:",
        host.group_id
      );
      const imResponse = await chatRef.current.getGroupOnlineMemberCount(
        host.group_id
      );
      console.log("Member count:", imResponse.data.memberCount);

      setOnlineCount(imResponse.data.memberCount); // 👈 store in state
    } catch (imError) {
      console.warn("getGroupOnlineMemberCount error:", imError);
      setOnlineCount(0);
    }
  };
  const getGroupOnlineMemberList = async () => {
    // if (!chatRef.current || !host?.group_id) return;
    // try {
    //   const imResponse = await chatRef.current.getGroupMemberList({
    //     groupID: host.group_id,
    //     count: 10,
    //   });
    //   setMemberList(imResponse.data ?? []); // fallback if no data
    // } catch (imError) {
    //   console.warn("getGroupOnlineMemberCount error:", imError);
    //   setMemberList(null); // explicit reset
    // }
  };
  // Auto-refresh online count every 10s while host is live
  useEffect(() => {
    if (!host?.group_id) return;
    getGroupOnlineMemberCount(); // initial fetch
    getGroupOnlineMemberList();
    const interval = setInterval(() => {
      getGroupOnlineMemberCount();
      getGroupOnlineMemberList();
    }, 10000);
    return () => clearInterval(interval);
  }, [host?.group_id]);
  const sendRoomMessage = async (text: string) => {
    await sendMessage(text, "roomMessage");
  };
  const handleFollow = async (uniqueId: string): Promise<boolean> => {
    try {
      const res = await followApi(uniqueId);

      if (res?.data?.success) {
        setHost((prev: any) => ({
          ...prev,
          is_following: true,
          followers: (prev?.followers || 0) + 1,
        }));
        showToast("✅ Followed successfully", "success");
        return true;
      } else {
        showToast("❌ Failed to follow", "error");
        return false;
      }
    } catch (err) {
      console.error("Follow error:", err);
      showToast("❌ Network error while following", "error");
      return false;
    }
  };

  const handleSendGift = async (
    gift: Gift,
    quantity: number = 1,
    giftType: "stream_gift" = "stream_gift"
  ) => {
    const totalCost = gift.price * quantity;

    if (rechargeBalance < totalCost) {
      showToast("❌ Not enough balance", "error");
      return;
    }

    deductRecharge(totalCost);
    await sendGiftApi(host.unique_id, gift.id, giftType, quantity);

    // 🔥 Chat message
    const message = chatRef.current?.createTextMessage({
      to: host.group_id,
      conversationType: TencentCloudChat.TYPES.CONV_GROUP,
      // payload: {  
      //   text: JSON.stringify({
      //     operationType: "roomGift",
      //     giftId: gift.id,
      //     giftName: gift.name,
      //     giftImage: gift.icon,
      //     giftAmount: gift.price,
      //     quantity,
      //     userName: user.name,
      //   }),
      // },
      payload: {
        text: JSON.stringify({
          operationType: "roomGift",
          userName: user?.name,
          userMessage: gift.icon,
          userProfilePhoto: user?.profile_photo || "",
          groupId: host?.group_id,
          userId: user?.unique_id || "", // Use user's unique_id
          userLevel: user?.level || 0,
          giftName: gift.name,
          giftAmount: totalCost,
          isMute:false,
        }),
      },
      needReadReceipt: false,
    });

    message && (await chatRef.current?.sendMessage(message));
    setMessages((prev) => [
      ...prev,
      {
        type: "gift",
        giftName: gift.name,
        giftPrice: gift.price,
        quantity,
        giftImage: gift.icon,
        sender: user.name,
      },
    ]);
    // 🔥 Local UI
    setBlastGifts((prev) => [
      {
        id: gift.id,
        name: gift.name,
        icon: gift.icon,
        price: gift.price,
        quantity,
        totalCoins: gift.price * quantity,
      },
      ...prev,
    ]);
  };

  const joinGroup = async (groupID: string) => {
    console.log("Joining group:", groupID);

    // ✅ PREVENT DOUBLE JOIN
    if (joinedGroupRef.current === groupID) {
      console.log("Already joined group, skipping:", groupID);
      return;
    }

    if (!chatRef.current) {
      console.log("Chat not ready yet");
      return;
    }

    try {
      await chatRef.current.joinGroup({ groupID });

      // ✅ mark as joined BEFORE sending message
      joinedGroupRef.current = groupID;

      showToast("Joined Group Successfully", "success");

      // ✅ KEEP YOUR MESSAGE EXACTLY AS IS
      await sendMessage("joined the group", "roomMessage");
    } catch (err: any) {
      showToast(err?.message || "Failed to join group", "error");
    }
  };

  const handleExitRoom = async () => {
    console.log("Exiting room", trtcInstance.current);

    if (trtcInstance.current) {
      try {
        await trtcInstance.current.exitRoom();
        trtcInstance.current.destroy();
        trtcInstance.current = null;
      } catch (err) {
        console.error("Error exiting room:", err);
      }
    }
    joinedGroupRef.current = null;
    // Always navigate
    navigate("/");
  };

  console.log("StreamProvider render", messages);
  // ------------------- TRTC -------------------
  return (
    <StreamContext.Provider
      value={{
        host,
        userSig,
        hostSig,
        sdkAppId,
        messages,
        cdnPullUrl,
        sendRoomMessage,
        handleSendGift,
        joinGroup,
        handleExitRoom,
        showToast,
        gifts,
        blastGifts,
        rechargePlans,
        isLoading,
        showCallUI,
        setShowCallUI,
        toastQueue,
        hostStatus,
        onlineCount,
        memberList,
        handleFollow,
        micUsers,
        setMicUsers,
      }}
    >
      {children}
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {toastQueue.map((toast, index) => (
          <div
            key={index}
            className={`px-4 py-2 rounded-lg shadow-lg text-white 
            ${toast.type === "success" ? "bg-green-500" : ""} 
            ${toast.type === "error" ? "bg-red-500" : ""} 
            ${toast.type === "warning" ? "bg-yellow-500" : ""} 
            ${toast.type === "info" ? "bg-blue-500" : ""}`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </StreamContext.Provider>
  );
};

export const useStream = () => {
  const ctx = useContext(StreamContext);
  if (!ctx) throw new Error("useStream must be used within StreamProvider");
  return ctx;
};
