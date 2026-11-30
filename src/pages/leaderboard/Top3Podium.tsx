import { motion } from "framer-motion";
import { LeaderboardUser } from "./types";
import coinIcon from "@/assets/coin.png";

type Props = {
  users: LeaderboardUser[];
};

/**
 * index 1 → 🥇
 * index 0 → 🥈
 * index 2 → 🥉
 */
const podiumOrder = [1, 0, 2];

type PodiumCardProps = {
  user: LeaderboardUser;
  delay: number;
  rankLabel: string;
  gradient: string;
  crown?: boolean;
};

const PodiumCard = ({
  user,
  delay,
  rankLabel,
  gradient,
  crown,
}: PodiumCardProps) => {
  return (
    <motion.div
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="relative flex flex-col items-center"
    >
      {/* Crown */}
      {crown && (
        <span className="absolute -top-4 z-20 text-xl">👑</span>
      )}

      {/* Podium */}
      <div
        className={`relative w-24 h-36 ${gradient} rounded-t-2xl shadow-xl flex flex-col items-center pt-3 podium-arrow`}
      >
        {/* Avatar INSIDE podium */}
        <div className="relative z-10 mb-2">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-14 h-14 rounded-full border-2 border-white object-cover"
          />
        </div>

        {/* Rank */}
        <span className="text-xs font-semibold text-white">
          {rankLabel}
        </span>

        {/* Name */}
        <p className="text-xs text-white font-semibold truncate w-20 text-center mt-1">
          {user.name}
        </p>

        {/* Coins */}
        <div className="flex items-center gap-1 text-xs font-bold text-yellow-200 mt-1">
          <img src={coinIcon} className="w-3 h-3" />
          {user.coins.toLocaleString()}
        </div>
      </div>
    </motion.div>
  );
};

const Top3Podium = ({ users }: Props) => {
  if (users.length !== 3) return null;

  const podium = podiumOrder.map((i) => users[i]);

  return (
    <div className="flex justify-center items-end gap-4 mb-6">
      {/* 🥈 No.2 */}
      <PodiumCard
        user={podium[0]}
        delay={0.2}
        rankLabel="No.2"
        gradient="bg-gradient-to-b from-blue-400 to-blue-600"
      />

      {/* 🥇 No.1 */}
      <PodiumCard
        user={podium[1]}
        delay={0}
        rankLabel="No.1"
        crown
        gradient="bg-gradient-to-b from-orange-400 to-orange-600"
      />

      {/* 🥉 No.3 */}
      <PodiumCard
        user={podium[2]}
        delay={0.4}
        rankLabel="No.3"
        gradient="bg-gradient-to-b from-pink-400 to-pink-600"
      />
    </div>
  );
};

export default Top3Podium;
