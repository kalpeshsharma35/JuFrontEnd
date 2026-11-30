import { useState, useEffect } from "react";
import axiosInstance from "@/components/utils/axios";

/* ---------------- Types ---------------- */

interface Transaction {
  id: number;
  user_unique_id: string;
  coins: number;
  amount: number;
  status: string;
  recalled: boolean;
}

interface UserPreview {
  unique_id: string;
  name: string;
  avatar?: string;
  phone?: string;
  email?: string;
  status: "ACTIVE" | "BLOCKED" | "SUSPENDED";
}

/* ---------------- Debounce Hook ---------------- */

const useDebounce = (value: string, delay = 600) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};

/* ---------------- Component ---------------- */

const TraderDashboard = () => {
  const [transferType, setTransferType] = useState("Coins");
  const [userId, setUserId] = useState("");
  const [coins, setCoins] = useState<number | null>(null);
  const [amount, setAmount] = useState<number | null>(null);

  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentTx, setCurrentTx] = useState<Transaction | null>(null);

  /* -------- User Lookup State -------- */
  const [userPreview, setUserPreview] = useState<UserPreview | null>(null);
  const [fetchingUser, setFetchingUser] = useState(false);
  const [userCache, setUserCache] = useState<Record<string, UserPreview>>({});

  const debouncedUserId = useDebounce(userId);

  /* ---------------- Token Init ---------------- */
  useEffect(() => {
    const hash = window.location.hash;
    const tokenFromHash = new URLSearchParams(hash.replace("#", "")).get("token");
    const tokenFromStorage = localStorage.getItem("trader_token");
    const finalToken = tokenFromHash || tokenFromStorage;

    if (finalToken) {
      localStorage.setItem("trader_token", finalToken);
    }
  }, []);

  /* ---------------- User Lookup ---------------- */
  useEffect(() => {
    if (!debouncedUserId) {
      setUserPreview(null);
      return;
    }

    // Cache hit
    if (userCache[debouncedUserId]) {
      setUserPreview(userCache[debouncedUserId]);
      return;
    }

    const fetchUser = async () => {
      setFetchingUser(true);
      try {
        const res = await axiosInstance.get(
          `/users/by-unique-id/${debouncedUserId}`
        );

        const user: UserPreview = res.data.data;

        setUserCache((prev) => ({
          ...prev,
          [debouncedUserId]: user,
        }));

        setUserPreview(user);
      } catch {
        setUserPreview(null);
      } finally {
        setFetchingUser(false);
      }
    };

    fetchUser();
  }, [debouncedUserId]);

  /* ---------------- Preview ---------------- */
  const handlePreview = () => {
    if (!userId || !coins || !amount) {
      alert("Please fill all fields");
      return;
    }

    if (!userPreview) {
      alert("User not found");
      return;
    }

    if (userPreview.status !== "ACTIVE") {
      alert("User is blocked or suspended");
      return;
    }

    setShowConfirm(true);
  };

  /* ---------------- Initiate Transfer ---------------- */
  const handleTransfer = async () => {
    setLoading(true);

    try {
      const res = await axiosInstance.post(
        "/traders/transactions/initiate",
        {
          user_unique_id: userId,
          coins,
          amount,
          remarks: "Manual transfer",
        }
      );

      setCurrentTx(res.data?.data?.savedTx);
      setShowConfirm(false);
      setUserId("");
      setCoins(null);
      setAmount(null);
      setUserPreview(null);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Activate ---------------- */
  const handleActivate = async () => {
    if (!currentTx) return;
    setLoading(true);

    try {
      const res = await axiosInstance.patch(
        `/traders/transactions/${currentTx.id}/activate`
      );
      setCurrentTx(res.data?.data?.tx);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Recall ---------------- */
  const handleRecall = async () => {
    if (!currentTx) return;
    setLoading(true);

    try {
      const res = await axiosInstance.patch(
        `/traders/transactions/${currentTx.id}/recall`
      );
      setCurrentTx(res.data?.data?.tx ?? res.data);
    } finally {
      setLoading(false);
    }
  };

  const handleNewTransfer = () => setCurrentTx(null);

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-500 to-orange-400 text-white p-4">
      <h1 className="text-xl font-bold mb-4">Trader Dashboard</h1>

      {/* ---------------- Transfer Form ---------------- */}
      {!currentTx && (
        <div className="bg-white/10 rounded-2xl p-6 max-w-md mx-auto">
          <h2 className="text-lg font-semibold mb-4 text-center">
            Manual Transfer
          </h2>

          <input
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="User Unique ID"
            className="w-full bg-white/20 px-4 py-3 rounded-xl mb-1"
          />

          {fetchingUser && (
            <p className="text-xs text-white/70">Checking user…</p>
          )}

          {userPreview && (
            <p
              className={`text-xs mt-1 ${
                userPreview.status === "ACTIVE"
                  ? "text-green-200"
                  : "text-red-300"
              }`}
            >
              {userPreview.name} • {userPreview.status}
            </p>
          )}

          <input
            type="number"
            placeholder="Coins"
            value={coins ?? ""}
            onChange={(e) => setCoins(Number(e.target.value))}
            className="w-full bg-white/20 px-4 py-3 rounded-xl mt-3"
          />

          <input
            type="number"
            placeholder="Amount (₹)"
            value={amount ?? ""}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full bg-white/20 px-4 py-3 rounded-xl mt-3"
          />

          <button
            onClick={handlePreview}
            className="w-full bg-yellow-400 text-black font-semibold rounded-full py-3 mt-4"
          >
            Preview Transfer
          </button>
        </div>
      )}

      {/* ---------------- Current Transaction ---------------- */}
      {currentTx && (
        <div className="bg-white/10 rounded-2xl p-6 max-w-md mx-auto mt-6">
          <p>User: <b>{currentTx.user_unique_id}</b></p>
          <p>Coins: <b>{currentTx.coins}</b></p>
          <p>Amount: <b>₹{currentTx.amount}</b></p>
          <p>Status: <b>{currentTx.status}</b></p>

          <div className="flex gap-3 mt-4">
            {currentTx.status === "PENDING" && (
              <button
                onClick={handleActivate}
                className="flex-1 bg-green-500 rounded-full py-2"
              >
                Activate
              </button>
            )}

            {currentTx.status === "SUCCESS" && !currentTx.recalled && (
              <button
                onClick={handleRecall}
                className="flex-1 bg-red-500 rounded-full py-2"
              >
                Recall
              </button>
            )}

            <button
              onClick={handleNewTransfer}
              className="flex-1 bg-white/20 rounded-full py-2"
            >
              New Transfer
            </button>
          </div>
        </div>
      )}

      {/* ---------------- Confirmation Modal ---------------- */}
      {showConfirm && userPreview && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full text-gray-900">
            <h3 className="text-lg font-bold mb-4 text-center">
              Confirm Transfer
            </h3>

            <div className="flex items-center gap-3 bg-gray-100 p-3 rounded-xl mb-4">
              <img
                src={userPreview.avatar || "/avatar-placeholder.png"}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <p className="font-semibold">{userPreview.name}</p>
                <p className="text-xs text-gray-600">
                  {userPreview.phone || userPreview.email}
                </p>
              </div>
            </div>

            {userPreview.status !== "ACTIVE" && (
              <div className="bg-red-100 text-red-700 p-2 rounded mb-3 text-sm">
                ⚠ User is {userPreview.status}
              </div>
            )}

            <p>User ID: <b>{userId}</b></p>
            <p>Coins: <b>{coins}</b></p>
            <p>Amount: <b>₹{amount}</b></p>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleTransfer}
                disabled={loading || userPreview.status !== "ACTIVE"}
                className="px-4 py-2 bg-green-600 text-white rounded-lg disabled:bg-gray-400"
              >
                {loading ? "Processing…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TraderDashboard;
