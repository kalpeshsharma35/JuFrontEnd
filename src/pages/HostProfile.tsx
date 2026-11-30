import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import axiosInstance from "@/components/utils/axios";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  UsersIcon,
  UserCheckIcon,
  GiftIcon,
  FlameIcon,
  IndianRupeeIcon,
  WalletIcon,
  Star,
  UserPlusIcon,
  ChevronRight,
  TrophyIcon,
} from "lucide-react";
import { useCall } from "@/context/CallContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import TopUpDrawer from "@/components/TopUpDrawer";
import { useWallet } from "@/context/WalletContext";

/* -------------------------------------------------------------------------- */
/*                            Reusable Action Buttons                          */
/* -------------------------------------------------------------------------- */
function ActionButtons({
  isFollowing,
  isLoading,
  onFollow,
  onCall,
  className = "",
}: {
  isFollowing: boolean;
  isLoading: boolean;
  onFollow: () => void;
  onCall: () => void;
  className?: string;
}) {
  return (
    <div className={`flex w-full gap-3 ${className}`}>
      <Button onClick={onCall} className="w-full" variant="destructive">
        Start Call
      </Button>

      <Button
        onClick={onFollow}
        disabled={isLoading || isFollowing}
        className={`w-full ${
          isFollowing
            ? "bg-gray-500 hover:bg-gray-600"
            : "bg-purple-500 hover:bg-purple-600"
        }`}
      >
        <UserPlusIcon className="w-4 h-4 mr-2" />
        {isFollowing ? "Following" : "Follow"}
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Main Page                                    */
/* -------------------------------------------------------------------------- */
export default function HostProfilePage() {
  const { startCall } = useCall();
  const navigate = useNavigate();
  const { hostId } = useParams();
  const location = useLocation();
  const { guard } = useAuthGuard(); // ✅ Auth Guard
  const { rechargeBalance } = useWallet(); // 🔹 Current user balance
  const initialHost = location.state?.host ?? null;
  const [host, setHost] = useState<any>(initialHost);
  const [loading, setLoading] = useState(!initialHost);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [tab, setTab] = useState("photos");
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  /* ----------------------------- Fetch profile ----------------------------- */
  useEffect(() => {
    if (initialHost) return;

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
  }, [hostId, initialHost]);

  /* ------------------------------ Derived data ------------------------------ */
  const isFollowing = !!host?.is_following;
  const photos = host?.albums ?? [];
  const comments = host?.comments ?? [];
  const gifts = host?.total_gifts_received ?? [];

  const avgRating = useMemo(() => {
    if (!comments.length) return 0;
    return (
      comments.reduce((sum: number, c: any) => sum + c.rating, 0) /
      comments.length
    );
  }, [comments]);
  const callRate = host?.call_rate || 0; // Host call rate
  /* ------------------------------ Handlers ---------------------------------- */
  const handleFollow = () => {
    guard(async () => {
      console.log("Attempting to follow host:", host);
      if (!host || isFollowLoading) return;

      setIsFollowLoading(true);

      try {
        if (!host.host_unique_id) throw new Error("Host ID not found");

        // Make API call first
        const res = await axiosInstance.post("/follow", {
          following_id: host.host_unique_id,
        });

        if (!res.data?.status) {
          throw new Error(res.data?.message || "Follow failed");
        }

        // Success: optimistic UI update
        setHost((prev: any) => ({
          ...prev,
          is_following: true,
          total_followers: (prev.total_followers || 0) + 1,
        }));
      } catch (err) {
        console.error("Follow failed:", err);
        alert("Failed to follow host. Please try again.");
      } finally {
        setIsFollowLoading(false);
      }
    });
  };
  const handleCall = () => {
    guard(() => {
      if (!rechargeBalance || rechargeBalance < callRate) {
        setIsTopUpOpen(true); // Show TopUp drawer
        return;
      }
      startCall(host, () => {
        navigate(`/videocall/${host.unique_id}`, { state: host });
      });
    });
  };

  if (loading || !host) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white">
        Loading host profile...
      </div>
    );
  }

  /* ------------------------------- Stats ------------------------------------ */
  const statCards = [
    {
      label: "Followers",
      value: host.total_followers || 0,
      icon: <UsersIcon />,
    },
    {
      label: "Following",
      value: host.total_following || 0,
      icon: <UserCheckIcon />,
    },
    { label: "Gifts", value: gifts.length, icon: <GiftIcon /> },
    {
      label: "Popularity",
      value: host.popularity_score || 0,
      icon: <FlameIcon />,
    },
    {
      label: "Rate/min",
      value: `₹${host.call_rate || 0}`,
      icon: <IndianRupeeIcon />,
    },
    {
      label: "Recharge",
      value: `₹${host.total_recharge || 0}`,
      icon: <WalletIcon />,
    },
    {
      label: "Earning",
      value: `₹${host.total_earning || 0}`,
      icon: <WalletIcon />,
    },
  ];

  /* -------------------------------------------------------------------------- */
  /*                                   UI                                       */
  /* -------------------------------------------------------------------------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f005c] via-[#5b0060] to-[#870160] text-white px-4 pb-28">
      {/* Banner */}
      <div className="relative">
        <img
          src={host.profile_photo}
          className="w-full h-64 object-cover rounded-2xl"
        />
        <img
          src={host.profile_photo}
          className="w-32 h-32 rounded-full border-4 border-white absolute -bottom-16 left-8"
        />
      </div>

      {/* Header */}
      <div className="mt-20 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold">{host.name}</h2>
          <p className="text-sm opacity-80">
            {host.country_name} {host.country_flag}
          </p>
          <p className="italic text-sm">{host.status}</p>
        </div>

        {/* Desktop Actions */}
        <ActionButtons
          isFollowing={isFollowing}
          isLoading={isFollowLoading}
          onFollow={handleFollow}
          onCall={handleCall}
          className="hidden md:flex"
        />
      </div>

      <p className="mt-4">{host.bio}</p>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6">
        {statCards.map((s, i) => (
          <div
            key={i}
            className="bg-gradient-to-r from-purple-600 to-pink-500 p-4 rounded-xl flex justify-between"
          >
            <div>
              <div className="text-sm opacity-80">{s.label}</div>
              <div className="text-xl font-semibold">{s.value}</div>
            </div>
            {s.icon}
          </div>
        ))}
      </div>
      {/* ---------------- TOP CONTRIBUTORS CTA ---------------- */}
      <div
        onClick={() => navigate(`/top-contributors/${hostId}`)}
        className="mt-6 cursor-pointer"
      >
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-yellow-400 via-orange-400 to-pink-500 p-[2px]">
          <div className="flex items-center justify-between rounded-xl bg-[#1f005c]/90 px-4 py-3 backdrop-blur">
            {/* LEFT */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-yellow-400/20">
                <TrophyIcon className="w-5 h-5 text-yellow-400" />
              </div>

              <div>
                <p className="text-sm font-semibold">Top Contributors</p>
                <p className="text-xs opacity-70">
                  See who supported {host.name} the most
                </p>
              </div>
            </div>

            {/* RIGHT */}
            <ChevronRight className="w-5 h-5 opacity-80" />
          </div>

          {/* glow */}
          <div className="absolute inset-0 rounded-xl bg-yellow-400/20 blur-xl pointer-events-none" />
        </div>
      </div>

      {/* Rating */}
      <div className="flex items-center gap-2 mt-6">
        Avg Rating: {avgRating.toFixed(1)}
        <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="mt-6">
        <TabsList className="grid grid-cols-3 bg-white/10">
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="comments">Comments</TabsTrigger>
          <TabsTrigger value="gifts">Gifts</TabsTrigger>
        </TabsList>

        <TabsContent value="photos">
          <div className="flex gap-4 overflow-x-auto mt-4">
            {photos.map((p: any, i: number) => (
              <Dialog key={i}>
                <DialogTrigger asChild>
                  <img
                    src={p.image_url}
                    className="w-40 h-40 rounded-xl object-cover cursor-pointer"
                  />
                </DialogTrigger>
                <DialogContent className="p-0">
                  <img
                    src={p.image_url}
                    className="w-full max-h-[80vh] object-contain"
                  />
                </DialogContent>
              </Dialog>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="comments">
          <div className="space-y-3 mt-4">
            {comments.map((c: any, i: number) => (
              <Card key={i} className="bg-white/10">
                <CardContent className="p-3">
                  <div className="flex justify-between">
                    <p className="font-semibold">{c.user}</p>
                    <div className="flex">
                      {[...Array(c.rating)].map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p>{c.comment}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="gifts">
          <div className="flex gap-4 overflow-x-auto mt-4">
            {gifts.map((g: any, i: number) => (
              <img
                key={i}
                src={g.gift_icon_url}
                className="w-20 h-20 p-2 rounded-xl bg-white/10"
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Mobile Actions */}
      <div className="fixed left-0 right-0 bottom-[72px] px-4 md:hidden z-50">
        <ActionButtons
          isFollowing={isFollowing}
          isLoading={isFollowLoading}
          onFollow={handleFollow}
          onCall={handleCall}
          className="flex-col"
        />
      </div>
      <TopUpDrawer isOpen={isTopUpOpen} onClose={() => setIsTopUpOpen(false)} />
    </div>
  );
}
