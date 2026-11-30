import { LeaderboardUser } from "@/pages/leaderboard/types";

/* ----------------------------------
   LOCAL MOCK DATA
---------------------------------- */

const LOCAL_USERS: LeaderboardUser[] = [
  {
      id: 1,
      name: "MR COOL",
      avatar: "https://i.pravatar.cc/100?img=14",
      coins: 13899,
      date: "2026-01-02",
      reward: 0,
      rank: 0
  },
  {
      id: 2,
      name: "User3629454",
      avatar: "https://i.pravatar.cc/100?img=12",
      coins: 9500,
      date: "2026-01-01",
      reward: 0,
      rank: 0
  },
  {
      id: 3,
      name: "User39719",
      avatar: "https://i.pravatar.cc/100?img=18",
      coins: 9300,
      date: "2026-01-01",
      reward: 0,
      rank: 0
  },
  {
      id: 4,
      name: "love-6369098164",
      avatar: "https://i.pravatar.cc/100?img=22",
      coins: 5500,
      date: "2025-12-28",
      reward: 0,
      rank: 0
  },
  {
      id: 5,
      name: "User753578446",
      avatar: "https://i.pravatar.cc/100?img=25",
      coins: 3000,
      date: "2025-12-20",
      reward: 0,
      rank: 0
  },
];

/* ----------------------------------
   DATE HELPERS
---------------------------------- */

const isCurrentWeek = (dateStr: string) => {
  const now = new Date();
  const date = new Date(dateStr);

  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay());
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return date >= start && date <= end;
};

/* ----------------------------------
   LOCAL API (ASYNC)
---------------------------------- */

export const fetchContributorLeaderboard = async (
  filter: "weekly" | "all"
): Promise<LeaderboardUser[]> => {
  // simulate network delay
  await new Promise((res) => setTimeout(res, 600));

  let data =
    filter === "weekly"
      ? LOCAL_USERS.filter((u) => isCurrentWeek(u.date))
      : LOCAL_USERS;

  // sort DESC by coins
  data = [...data].sort((a, b) => b.coins - a.coins);

  return data;
};
