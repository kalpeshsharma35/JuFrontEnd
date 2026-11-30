import React from "react";
import { FiGift } from "react-icons/fi";

export const GiftGrid = ({ gifts, loading, lastGiftRef }: any) => {
  if (!loading && gifts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center mt-16">
        <div className="bg-white/10 p-6 rounded-full mb-4">
          <FiGift className="text-white text-5xl" />
        </div>
        <h2 className="text-xl font-semibold">No Gifts Found</h2>
        <p className="text-gray-300 text-sm mt-2">
          You haven't sent any gifts yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
      {gifts.map((gift: any, index: number) => (
        <div
          key={gift.id}
          ref={index === gifts.length - 1 ? lastGiftRef : null}
          className="flex flex-col items-center bg-white/10 rounded-xl shadow p-2 hover:bg-white/20 transition-all duration-200"
        >
          <img
            src={gift.gift_image}
            alt={gift.name}
            className="w-16 h-16 object-contain mb-2"
          />
          <div className="text-xs font-semibold text-center truncate text-white">
            {gift.name}
          </div>
          <div className="text-xs text-gray-300">{gift.price} coins</div>
        </div>
      ))}

      {/* Skeleton Loader */}
      {loading &&
        Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse flex flex-col items-center bg-white/10 rounded-xl shadow p-2"
          >
            <div className="w-16 h-16 bg-white/20 rounded mb-2"></div>
            <div className="h-3 w-12 bg-white/20 rounded mb-1"></div>
            <div className="h-2 w-8 bg-white/20 rounded"></div>
          </div>
        ))}
    </div>
  );
};
