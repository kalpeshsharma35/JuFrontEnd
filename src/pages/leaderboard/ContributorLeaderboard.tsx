import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import Top3Podium from "./Top3Podium";
import { LeaderboardUser } from "./types";
import { fetchContributorLeaderboard } from "./leaderboard.local";
import coinIcon from "@/assets/coin.png";

export default function ContributorLeaderboard() {
  const navigate = useNavigate();

  const [filter, setFilter] = useState<"weekly" | "all">("weekly");
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  /* ---------------- FETCH DATA ---------------- */

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(false);

        const data = await fetchContributorLeaderboard(filter);

        // assign rank on frontend
        const ranked = data.map((u, i) => ({
          ...u,
          rank: i + 1,
        }));

        setUsers(ranked);
      } catch (e) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [filter]);

  /* ---------------- PODIUM + LIST ---------------- */

  const podiumUsers = useMemo(() => users.slice(0, 3), [users]);
  const listUsers = useMemo(() => users.slice(3), [users]);

  return (
    <div className="min-h-screen max-w-md mx-auto bg-gradient-to-b from-purple-400 via-purple-300 to-purple-200 px-3 pb-6 text-white">
      {/* ---------------- HEADER ---------------- */}
      <div className="flex items-center gap-3 pt-4 pb-2">
        <button
          onClick={() => navigate(-1)}
          className="text-xl font-semibold active:scale-95"
        >
          ←
        </button>
        <h1 className="text-lg font-semibold">Contributor</h1>
      </div>

      {/* ---------------- FILTER ---------------- */}
      <div className="flex justify-center my-3">
        <div className="flex bg-white/30 rounded-full p-1 text-sm">
          <button
            onClick={() => setFilter("weekly")}
            className={`px-4 py-1 rounded-full transition ${
              filter === "weekly"
                ? "bg-purple-600 text-white"
                : "text-white/80"
            }`}
          >
            WEEKLY
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-1 rounded-full transition ${
              filter === "all"
                ? "bg-purple-600 text-white"
                : "text-white/80"
            }`}
          >
            ALL
          </button>
        </div>
      </div>

      {/* ---------------- PODIUM ---------------- */}
      {!loading && podiumUsers.length === 3 && (
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-2 mb-10"
        >
          <Top3Podium users={podiumUsers} />
        </motion.div>
      )}

      {/* ---------------- LIST ---------------- */}
      <div className="bg-white rounded-2xl shadow text-black px-3 py-2 mt-5">
        {loading && (
          <p className="text-center py-6 text-sm text-gray-400">
            Loading leaderboard…
          </p>
        )}

        {error && (
          <div className="text-center py-6">
            <p className="text-sm mb-2">Failed to load data</p>
            <button
              onClick={() => setFilter(filter)}
              className="px-4 py-1 bg-purple-600 text-white rounded-full text-sm"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && listUsers.length === 0 && (
          <p className="text-center py-6 text-sm text-gray-400">
            No data available
          </p>
        )}

        {listUsers.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between py-2 border-b last:border-b-0"
          >
            {/* LEFT */}
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-6 text-sm font-semibold text-gray-500">
                {user.rank}
              </span>

              <img
                src={user.avatar}
                className="w-9 h-9 rounded-full object-cover"
                alt={user.name}
              />

              <p className="text-sm font-semibold truncate max-w-[140px]">
                {user.name}
              </p>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-1 font-bold text-yellow-600">
              <img src={coinIcon} className="w-4 h-4" alt="coins" />
              {user.coins.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
