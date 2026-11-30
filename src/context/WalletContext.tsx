import React, { createContext, useContext, useEffect, useState } from "react";
import axiosInstance from "@/components/utils/axios";
import { useAuth } from "@/hooks/useAuth";

interface HostApplication {
  applied: boolean;
  status: string | null;
  message: string;
}

interface WalletContextProps {
  rechargeBalance: number;
  earningBalance: number;
  followersCount: number;
  followingCount: number;
  averageRating: number;
  richLevel: number;
  charmLevel: number;
  hostApplication: HostApplication | null;
  loading: boolean;
  fetchWalletData: () => Promise<void>;
  deductRecharge: (amount: number) => void;
  deductEarning: (amount: number) => void;
  refreshWallet: () => Promise<void>;
}

const WalletContext = createContext<WalletContextProps | null>(null);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [rechargeBalance, setRechargeBalance] = useState(0);
  const [earningBalance, setEarningBalance] = useState(0);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [richLevel, setRichLevel] = useState(0);
  const [charmLevel, setCharmLevel] = useState(0);
  const [hostApplication, setHostApplication] = useState<HostApplication | null>(null);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch wallet balances + profile stats from API
  const fetchWalletData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await axiosInstance.get("/wallet/get-balance-and-followers");
      const data = res.data?.data;

      console.log("✅ Wallet fetched:", data);

      setRechargeBalance(data?.recharge_wallet ?? 0);
      setEarningBalance(data?.earning_wallet ?? 0);
      setFollowersCount(data?.followers_count ?? 0);
      setFollowingCount(data?.following_count ?? 0);
      setAverageRating(data?.avarage_rating ?? 0);
      setRichLevel(data?.rich_level ?? 0);
      setCharmLevel(data?.charm_level ?? 0);
      setHostApplication(data?.host_application ?? null);
    } catch (err) {
      console.error("❌ Failed to fetch wallet:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Deduct balances separately
  const deductRecharge = (amount: number) =>
    setRechargeBalance((prev) => Math.max(prev - amount, 0));

  const deductEarning = (amount: number) =>
    setEarningBalance((prev) => Math.max(prev - amount, 0));

  // ✅ Refresh wallet manually
  const refreshWallet = async () => {
    await fetchWalletData();
  };

  // ✅ Fetch wallet on login and auto-refresh every 5 mins
  useEffect(() => {
    if (user) {
      fetchWalletData();
      const interval = setInterval(fetchWalletData, 300000); // Refresh every 5 min
      return () => clearInterval(interval);
    }
  }, [user]);

  return (
    <WalletContext.Provider
      value={{
        rechargeBalance,
        earningBalance,
        followersCount,
        followingCount,
        averageRating,
        richLevel,
        charmLevel,
        hostApplication,
        loading,
        fetchWalletData,
        deductRecharge,
        deductEarning,
        refreshWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

// ✅ Hook to use WalletContext
export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within WalletProvider");
  return context;
};
