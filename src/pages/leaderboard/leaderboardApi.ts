import axios from "axios";
import { LeaderboardType, LeaderboardUser, WeekFilter } from "./types";
import { MOCK_LEADERBOARD } from "./mockData";

/* 🔁 TOGGLE THIS FLAG */
const USE_MOCK_API = true;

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

/* ---------------- MOCK API ---------------- */

const mockFetchLeaderboard = async ({
  type,
  weekFilter,
  page,
}: {
  type: LeaderboardType;
  weekFilter: WeekFilter;
  page: number;
}) => {
  await new Promise((res) => setTimeout(res, 800));

  const filtered = MOCK_LEADERBOARD[type].filter((u) =>
    weekFilter === "current"
      ? isCurrentWeek(u.date)
      : !isCurrentWeek(u.date)
  );

  const start = (page - 1) * PAGE_SIZE;
  const data = filtered.slice(start, start + PAGE_SIZE);

  return {
    data,
    total: filtered.length,
  };
};

/* ---------------- REAL API ---------------- */
/*
EXPECTED BACKEND RESPONSE:
{
  data: LeaderboardUser[],
  total: number
}
*/

const realFetchLeaderboard = async (params: {
  type: LeaderboardType;
  weekFilter: WeekFilter;
  page: number;
}) => {
  const res = await axios.get("/api/leaderboard", {
    params,
  });
  return res.data;
};

/* ---------------- EXPORT ---------------- */

export const fetchLeaderboard = (params: {
  type: LeaderboardType;
  weekFilter: WeekFilter;
  page: number;
}) => {
  return USE_MOCK_API
    ? mockFetchLeaderboard(params)
    : realFetchLeaderboard(params);
};
