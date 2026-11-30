import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStream } from "@/context/StreamContext";

interface Profile {
  photo: string;
  name: string;
  bio: string;
  earned: string | number;
  followers: number;
  is_following: boolean;
  unique_id: string;
}

interface Gift {
  id: number;
  icon: string;
  name: string;
  price: number;
}

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
  gifts: Gift[];
  onFollow: () => void;   // ✅ parent will handle follow logic
}

const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  onClose,
  profile,
  gifts,
  onFollow,
}) => {
  const [activeTab, setActiveTab] = useState<"all" | "gifts">("all");
  const navigate = useNavigate();
  console.log("ProfileDrawer rendered with profile:", profile);
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 200, damping: 30 }}
            className="fixed bottom-0 left-0 w-full max-w-[500px] mx-auto right-0 
             bg-white/5 backdrop-blur-2xl rounded-t-3xl shadow-lg z-50 
             border border-white/10"
          >
            {/* Header */}
            <div className="relative">
              <button
                className="absolute top-3 right-3 text-white text-2xl"
                onClick={onClose}
              >
                ✕
              </button>

              <div className="flex flex-col items-center p-6 text-white">
                <img
                  src={profile.photo}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                />
                <h2 className="text-lg font-semibold mt-3">{profile.name}</h2>
                <p className="text-sm opacity-80">{profile.bio}</p>

                {/* Stats */}
                <div className="flex gap-10 mt-4 text-center">
                  <div>
                    <p className="text-lg font-bold">{profile.earned}</p>
                    <p className="text-xs opacity-80">💎 Earned</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold">{profile.followers}</p>
                    <p className="text-xs opacity-80">👥 Followers</p>
                  </div>
                </div>
                
                {profile.is_following ? (
                  <button
                    onClick={() => navigate(`/messages/${profile.unique_id}`)}
                    className="mt-5 bg-blue-600 px-8 py-2 rounded-full text-white text-sm shadow hover:bg-blue-700 transition"
                  >
                    💬 Message
                  </button>
                ) : (
                  <button
                    onClick={onFollow}
                    className="mt-5 bg-pink-600 px-8 py-2 rounded-full text-white text-sm shadow hover:bg-pink-700 transition"
                  >
                    ➕ Follow
                  </button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex justify-around border-t border-white/10 text-sm font-medium text-white">
              <button
                onClick={() => setActiveTab("all")}
                className={`py-3 flex-1 text-center ${
                  activeTab === "all"
                    ? "border-b-2 border-pink-400 text-pink-400"
                    : "hover:bg-white/10"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveTab("gifts")}
                className={`py-3 flex-1 text-center ${
                  activeTab === "gifts"
                    ? "border-b-2 border-pink-400 text-pink-400"
                    : "hover:bg-white/10"
                }`}
              >
                Gifts
              </button>
            </div>

            {/* Content */}
            <div className="p-5 max-h-[40vh] overflow-y-auto">
              {activeTab === "all" ? (
                <div className="flex flex-col items-center text-white/80">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-xl">
                    📷
                  </div>
                  <p className="mt-2 text-sm">No Posts</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {gifts.map((gift) => (
                    <button
                      key={gift.id}
                      className="flex flex-col items-center bg-white/5 rounded-lg p-2 hover:bg-white/10 transition"
                    >
                      <img src={gift.icon} className="w-10 h-10" />
                      <span className="text-white text-xs mt-1">
                        {gift.name}
                      </span>
                      <span className="text-pink-400 text-xs">
                        💎 {gift.price}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProfileDrawer;
