import { LeaderboardType, LeaderboardUser } from "./types";

const today = new Date();

const formatDate = (date: Date) =>
  date.toISOString().split("T")[0];

const daysAgo = (days: number) => {
  const d = new Date(today);
  d.setDate(today.getDate() - days);
  return formatDate(d);
};

const generateUsers = (prefix: string): LeaderboardUser[] =>
  Array.from({ length: 30 }).map((_, i) => ({
    id: i + 1,
    name: `${prefix} User ${i + 1}`,
    avatar: `https://randomuser.me/api/portraits/women/${i % 70}.jpg`,
    coins: 100000 - i * 1200,
    reward: 300000 - i * 5000,
    rank: i + 1,
    date: i % 2 === 0 ? daysAgo(2) : daysAgo(9), 
    // 👆 even = current week, odd = previous week
  }));

export const MOCK_LEADERBOARD: Record<LeaderboardType, LeaderboardUser[]> = {
  charm: generateUsers("Charm"),
  rich: generateUsers("Rich"),
  call: generateUsers("Call"),
};
