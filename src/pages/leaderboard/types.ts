export type LeaderboardType = "charm" | "rich" | "call";
export type WeekFilter = "current" | "previous";

export interface LeaderboardUser {
  id: number;
  name: string;
  avatar: string;
  coins: number;
  reward: number;
  rank: number;
  date: string; // 👈 YYYY-MM-DD
}
