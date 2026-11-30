import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useState } from "react";

export interface Gift {
  id: number;
  name: string;
  price: number;
  icon: string;
}

interface GiftDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  gifts: Gift[];
  onTopUpClick?: () => void;
  initialQuantity?: number;
  receiverId?: string | number;
  onSendGift: (
    gift: Gift,
    quantity: number,
    type: "call_gift" | "stream_gift",
    receiverId: string | number
  ) => void; // NEW
  mode?: "call" | "stream"; // NEW optional
}

const GiftDrawer = ({
  isOpen,
  onClose,
  gifts,
  onTopUpClick,
  initialQuantity = 1,
  receiverId,
  onSendGift,
  mode = "call",
}: GiftDrawerProps) => {
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 768;
  const [selectedQuantity, setSelectedQuantity] = useState(initialQuantity);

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
              ${
                isMobile
                  ? "w-full h-[70vh] mt-auto rounded-t-2xl"
                  : "w-[360px] h-[80vh] rounded-l-2xl mt-20 ml-auto"
              }`}
          >
            {/* Header */}
            <div className="flex justify-between items-center p-4 text-white font-semibold text-lg">
              <span>🎁 Gifts</span>
              <div className="flex gap-2">
                {onTopUpClick && (
                  <button
                    onClick={onTopUpClick}
                    className="bg-yellow-400 text-black text-xs px-3 py-1 rounded-full shadow hover:bg-yellow-300"
                  >
                    💎 Top-Up
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-white/20 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="px-4 mb-2 flex items-center gap-2">
              <span className="text-white text-sm">Quantity:</span>
              <input
                type="number"
                min={1}
                value={selectedQuantity}
                onChange={(e) => setSelectedQuantity(Number(e.target.value))}
                className="w-16 p-1 rounded text-black text-center"
              />
            </div>

            {/* Gifts Grid */}
            <div className="mt-2 px-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-4 gap-3">
                {gifts.map((gift) => (
                  <button
                    key={gift.id}
                    onClick={() => {
                      if (!receiverId) {
                        console.warn("No receiverId provided for gift.");
                        return;
                      }
                      onSendGift(
                        gift,
                        selectedQuantity,
                        mode === "call" ? "call_gift" : "stream_gift",
                        receiverId
                      );
                      onClose();
                    }}
                    className="flex flex-col items-center bg-purple-800/40 border border-purple-600 rounded-xl p-3 hover:bg-purple-700/60 transition shadow-md"
                  >
                    <img src={gift.icon} className="w-10 h-10" />
                    <span className="text-white text-xs mt-1">{gift.name}</span>
                    <span className="text-pink-400 text-[10px]">
                      💎 {gift.price}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GiftDrawer;
