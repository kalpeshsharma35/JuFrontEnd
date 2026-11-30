import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

import { LeaderboardType, LeaderboardUser, WeekFilter } from "./types";
import { MOCK_LEADERBOARD } from "./mockData";
import LeaderboardSkeleton from "./LeaderboardSkeleton";
import Top3Podium from "./Top3Podium";
import { Card } from "@/components/ui/card";
import coinIcon from "@/assets/coin.png";

/* ---------------- CONFIG ---------------- */

const PAGE_SIZE = 8;

/* ---------------- DATE HELPERS ---------------- */

const isCurrentWeek = (dateStr: string) => {
  const date = new Date(dateStr);
  const now = new Date();

  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return date >= start && date <= end;
};

/* ---------------- PROPS ---------------- */

type Props = {
  type: LeaderboardType;
  weekFilter: WeekFilter;
};

/* ---------------- COMPONENT ---------------- */

const LeaderboardList = ({ type, weekFilter }: Props) => {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loaderRef = useRef<HTMLDivElement | null>(null);
  const [isSticky, setIsSticky] = useState(false);

  /* ---------------- STICKY PODIUM SCROLL ---------------- */

  useEffect(() => {
    const onScroll = () => setIsSticky(window.scrollY > 120);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ---------------- RESET ON TAB / WEEK CHANGE ---------------- */

  useEffect(() => {
    setPage(1);
    setItems([]);
    setHasMore(true);
    setError(false);
  }, [type, weekFilter]);

  /* ---------------- MOCK API (AXIOS) ---------------- */

  const fetchLeaderboard = async (pageNo: number) => {
    try {
      setLoading(true);
      setError(false);

      // 🔁 MOCK AXIOS CALL (replace URL later)
      await axios.get("/mock-api/leaderboard");
      //   await axios.get(`/leaderboard`, {
      //     params: { type, week: weekFilter, page, limit: PAGE_SIZE },
      //   });
      const filtered = MOCK_LEADERBOARD[type].filter((u) =>
        weekFilter === "current"
          ? isCurrentWeek(u.date)
          : !isCurrentWeek(u.date)
      );

      const start = (pageNo - 1) * PAGE_SIZE;
      const next = filtered.slice(start, start + PAGE_SIZE);

      setItems((prev) => [...prev, ...next]);
      setHasMore(start + PAGE_SIZE < filtered.length);
    } catch (e) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- FETCH ON PAGE CHANGE ---------------- */

  useEffect(() => {
    fetchLeaderboard(page);
  }, [page, type, weekFilter]);

  /* ---------------- INFINITE SCROLL ---------------- */

  useEffect(() => {
    if (!loaderRef.current || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPage((p) => p + 1);
        }
      },
      { threshold: 1 }
    );

    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  /* ---------------- PODIUM DATA ---------------- */

  const showPodium = type === "rich" || type === "charm";

  const podiumUsers = useMemo(() => {
    if (!showPodium) return [];
    return items.slice(0, 3);
  }, [items, showPodium]);

  const listUsers = showPodium ? items.slice(3) : items;

  /* ---------------- UI ---------------- */

  return (
    <>
      {/* 🏆 STICKY + ANIMATED PODIUM */}
      {showPodium && podiumUsers.length === 3 && (
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: isSticky ? 0.92 : 1,
          }}
          transition={{ duration: 0.4 }}
          className={`z-30 ${
            isSticky
              ? "sticky top-2 bg-gradient-to-b from-pink-400/95 to-orange-400/95 backdrop-blur-md rounded-xl py-2"
              : ""
          }`}
        >
          <Top3Podium users={podiumUsers} />
        </motion.div>
      )}

      {/* 📋 LIST */}
      <Card className="bg-white/10 border-0 rounded-2xl p-3 space-y-3">
        {listUsers.map((user) => (
          <div
            key={user.id}
            className="flex items-center justify-between bg-white/10 rounded-xl px-3 py-2"
          >
            {/* LEFT SIDE */}
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-6 font-bold text-sm">{user.rank}</span>

              <img
                src={user.avatar}
                className="w-10 h-10 rounded-full object-cover"
                alt={user.name}
              />

              <div className="min-w-0">
                <p className="text-sm font-semibold truncate w-32">
                  {user.name}
                </p>

                {/* <p className="text-xs text-yellow-300">
                  Blast Reward {user.reward.toLocaleString()}
                </p> */}
              </div>
            </div>

            {/* RIGHT SIDE (COINS LIKE IMAGE) */}
            <div className="flex flex-col items-end text-right">
              <div className="flex items-center gap-1 font-bold text-sm">
                <img
                  src={coinIcon}
                  alt="Coins"
                  className="w-4 h-4 drop-shadow-[0_0_4px_rgba(255,215,0,0.6)]"
                />
                <span>{user.coins.toLocaleString()}</span>
              </div>
              <p className="text-xs text-yellow-300 mt-1">
                Blast Reward {user.reward.toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </Card>

      {/* ✨ SHIMMER */}
      {loading && <LeaderboardSkeleton />}

      {/* 😕 EMPTY STATE */}
      {!loading && !error && items.length === 0 && (
        <p className="text-center text-sm opacity-70 mt-6">
          No data available for this week
        </p>
      )}

      {/* ❌ ERROR STATE */}
      {error && (
        <div className="text-center mt-6">
          <p className="text-sm mb-2">Something went wrong</p>
          <button
            onClick={() => fetchLeaderboard(page)}
            className="px-4 py-1 rounded-full bg-yellow-400 text-black text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {/* 👀 INFINITE SCROLL TARGET */}
      <div ref={loaderRef} className="h-8" />
    </>
  );
};

export default LeaderboardList;
