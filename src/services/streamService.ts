import axiosInstance from "@/components/utils/axios";

/* ---------- Gift Catalog ---------- */
export interface Gift {
  id: number;
  name: string;
  price: number;
  icon: string;
  status: string;
  type: "call" | "chat" | "stream" | "party";
}

export interface GiftCategory {
  id: number;
  name: string;
  icon: string;
  status: string;
  gifts: Gift[];
}

/* ---------- Blast Gift (LIVE EVENT) ---------- */
export interface BlastGift {
  id: number;
  name: string;
  icon: string;

  price: number;
  quantity: number;
  totalCoins: number;
}

/* ---------- Recharge ---------- */
export interface RechargePlan {
  id: number;
  name: string;
  coins: number;
  price: number;
}

/* ---------- APIs ---------- */
export async function fetchHost(hostId: string) {
  const res = await axiosInstance.get(`/hosts/${hostId}/profile`);
  return res.data.data;
}

export async function fetchUserSig(userId: string) {
  const res = await axiosInstance.post("/tencent/generate-user-sig", {
    userId,
  });
  return res.data.data;
}

export async function fetchGifts(): Promise<GiftCategory[]> {
  const res = await axiosInstance.get("/gifts");

  return (res.data.data || []).map((category: any): GiftCategory => ({
    id: category.id,
    name: category.name,
    icon: category.icon_url,
    status: category.status,

    gifts: (category.gifts || []).map((gift: any): Gift => ({
      id: gift.id,
      name: gift.name,
      price: gift.price_in_coins,
      icon: gift.icon_url,
      status: gift.status,
      type: gift.type,
    })),
  }));
}

export async function fetchRechargePlans(): Promise<RechargePlan[]> {
  const res = await axiosInstance.get("/admin/recharge-plans");
  return res.data.data || [];
}

export async function sendGiftApi(
  hostId: string,
  giftId: number,
  giftType: "call" | "chat" | "stream" | "party",
  quantity: number
) {
  const giftTypeMap = {
    call: "call_gift",
    chat: "chat_gift",
    stream: "stream_gift",
    party: "party_gift",
  } as const;

  const backendGiftType = giftTypeMap[giftType];

  console.log("🎁 Gift type mapping:", {
    frontendGiftType: giftType,
    backendGiftType,
  });

  return axiosInstance.post("/gifts/send-gift", {
    receiver_id: hostId,
    gift_id: giftId,
    gift_type: backendGiftType,
    quantity,
  });
}


export async function followApi(hostId: string) {
  return axiosInstance.post("/follow", {
    following_id: hostId,
  });
}
