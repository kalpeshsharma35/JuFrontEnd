import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import axiosInstance from "@/components/utils/axios";
import { useWallet } from "@/context/WalletContext";

interface Plan {
  id: number;
  type: string;
  coins: number;
  amount: number;
  status: string;
}

const TopUpDrawer = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { rechargeBalance, refreshWallet } = useWallet();
  const [timeLeft, setTimeLeft] = useState(18 * 60 * 60 + 35 * 60 + 19);
  const [plans, setPlans] = useState<Plan[]>([]);
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;

  // Countdown Timer
  useEffect(() => {
    if (!isOpen) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen]);

  // Fetch plans dynamically
  useEffect(() => {
    if (!isOpen) return;
    const fetchPlans = async () => {
      try {
        const res = await axiosInstance.get("/wallet/topup-plans?type=offline");
        if (res.data?.status) setPlans(res.data.data || []);
      } catch (err) {
        console.error("Failed to fetch top-up plans:", err);
      }
    };
    fetchPlans();
  }, [isOpen]);

  // Recharge handler
  const handlePlanClick = async (plan: Plan) => {
    try {
      await axiosInstance.post("/wallet/recharge", { plan_id: plan.id });
      await refreshWallet(); // Update balance immediately
      alert(`Successfully recharged ${plan.coins.toLocaleString()} 💎`);
    } catch (err) {
      console.error("Recharge failed:", err);
      alert("Recharge failed. Please try again.");
    }
  };

  const formatTime = (seconds: number) => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex bg-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={isMobile ? { y: "100%" } : { x: "100%" }}
            animate={isMobile ? { y: 0 } : { x: 0 }}
            exit={isMobile ? { y: "100%" } : { x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className={`bg-gradient-to-b from-purple-400 to-pink-400 shadow-2xl flex flex-col
              ${isMobile ? "w-full h-[80vh] mt-auto rounded-t-2xl" : "w-[360px] h-[80vh] rounded-l-2xl mt-20 ml-auto"}`}
          >
            {/* Header */}
            <div className="flex justify-between items-center p-4 text-white font-semibold text-lg">
              <span>
                My Balance{" "}
                <span className="ml-2">{rechargeBalance.toLocaleString()} 💎</span>
              </span>
              <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full">
                <X size={20} />
              </button>
            </div>

            {/* Extra Return Banner */}
            {/* <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg mx-4 p-3 flex items-center gap-3 text-white">
              <div className="text-sm">
                <div className="font-bold">Extra Return</div>
                <div className="text-xs">⏱ {formatTime(timeLeft)}</div>
              </div>
              <div className="ml-auto text-lg font-bold">💎 30% + Card 10</div>
            </div> */}

            {/* Scrollable Plans */}
            <div className="flex-1 px-4 mt-4 overflow-y-auto">
              <h3 className="text-white text-sm mb-2">Recommended Plans</h3>
              <div className="grid grid-cols-2 gap-3 pb-24">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => handlePlanClick(plan)}
                    className="cursor-pointer bg-white/20 rounded-lg p-3 text-center text-white hover:bg-white/30"
                  >
                    <div className="text-lg font-bold">{plan.coins.toLocaleString()}</div>
                    <div className="mt-1 text-sm font-medium">₹{plan.amount}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 text-center text-sm text-white/90 bg-gradient-to-b from-purple-400 to-pink-400 border-t border-white/20">
              <div className="mb-2 flex justify-center gap-2">
                <img src="/upi.png" alt="UPI" className="h-4" />
                <img src="/paytm.png" alt="Paytm" className="h-4" />
              </div>
              <button className="bg-white text-purple-700 w-full py-2 rounded-lg font-medium">
                Change Payment Method
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TopUpDrawer;
