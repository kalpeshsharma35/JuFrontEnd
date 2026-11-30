import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy } from "lucide-react";
import axiosInstance from "@/components/utils/axios";

/* ------------------ TYPES ------------------ */
type BlastGift = {
  id: number;
  name: string;
  price: number; // coins per gift
  quantity: number;
  totalCoins: number; // price * quantity
  icon: string;
};

type Props = {
  hostId: string;
  gifts: BlastGift[];
};

/* ------------------ COMPONENT ------------------ */
export function BlastGiftOverlay({ hostId, gifts }: Props) {
  console.log("🚀 BlastGiftOverlay rendered with gifts:", gifts);
  /* ------------------ STATE ------------------ */
  const [initialized, setInitialized] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);

  const [targetAmount, setTargetAmount] = useState(10000);
  const [currentAmount, setCurrentAmount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const prevAmount = useRef(0);

  /* ------------------ FORMAT TIME ------------------ */
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  /* ------------------ INIT API (ONCE) ------------------ */
  useEffect(() => {
    if (initialized) return;

    const fetchBlastStatus = async () => {
      try {
        // const res = await axiosInstance.get(
        //   `/gifts/gift-blast-status/${hostId}`
        // );
        const res = await axiosInstance.get(
          `http://139.59.14.233:3000/gifts/gift-blast-status/${hostId}`
        );

        const d = res.data?.data;
        if (!d || !d.is_enabled) return;

        setIsEnabled(true);
        setTargetAmount(d.target_amount);
        setCurrentAmount(d.accumulated_amount);
        setSecondsLeft(d.time_left_seconds);

        prevAmount.current = d.accumulated_amount;
        setInitialized(true);
      } catch (err) {
        console.error("❌ Failed to init blast gift", err);
      }
    };

    fetchBlastStatus();
  }, [hostId, initialized]);

  /* ------------------ LOCAL COUNTDOWN ------------------ */
  useEffect(() => {
    if (!initialized || !isEnabled) return;

    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [initialized, isEnabled]);

  /* ------------------ LIVE GIFT UPDATES ------------------ */
  useEffect(() => {
    if (!initialized || !isEnabled || gifts.length === 0) return;

    const lastGift = gifts[0];
    const value = lastGift.totalCoins ?? lastGift.price ?? 0;

    setCurrentAmount((amt) => amt + value);

    if (value >= 50) triggerBigGiftEffect(value);
  }, [gifts]);

  /* ------------------ BIG GIFT EFFECT ------------------ */
  const triggerBigGiftEffect = (coins: number) => {
    // 🔊 Haptic feedback (mobile)
    navigator.vibrate?.(200);

    // 🎆 Hook for confetti / fullscreen animation
    console.log("🎉 BIG GIFT RECEIVED:", coins);
  };

  /* ------------------ UI GUARD ------------------ */
  if (!isEnabled) return null;

  const progress = Math.min((currentAmount / targetAmount) * 100, 100);

  /* ------------------ UI ------------------ */
  return (
    <AnimatePresence>
      <motion.div
        key={currentAmount}
        initial={{ scale: 1 }}
        animate={{
          scale: currentAmount > prevAmount.current ? [1, 1.08, 1] : 1,
          boxShadow:
            currentAmount > prevAmount.current
              ? "0 0 25px rgba(236,72,153,0.9)"
              : "0 0 0 rgba(0,0,0,0)",
        }}
        transition={{ duration: 0.4 }}
        className="absolute top-[58px] left-3 w-[190px]
                   bg-black/70 backdrop-blur-md
                   rounded-2xl px-3 py-3 z-50
                   border border-pink-500/40"
      >
        {/* HEADER */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 flex items-center justify-center
                          bg-pink-600/20 rounded-full
                          border border-pink-500/40"
          >
            <Trophy className="w-5 h-5 text-pink-400" />
          </div>

          <div className="flex flex-col text-white w-full">
            <span className="text-xs font-semibold">
              🎯 {currentAmount.toLocaleString()} /{" "}
              {targetAmount.toLocaleString()}
            </span>

            <span className="text-xl font-bold text-pink-400 leading-none">
              ⏱ {formatTime(secondsLeft)}
            </span>

            <span className="text-[11px] text-gray-300 mt-1">
              Please complete goal
            </span>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="mt-3 w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-pink-500 to-rose-400"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeOut", duration: 0.4 }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
