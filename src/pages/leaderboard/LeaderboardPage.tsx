import { useParams, useNavigate } from "react-router-dom";
import { LeaderboardType, WeekFilter } from "./types";
import LeaderboardList from "./LeaderboardList";
import { useState } from "react";

const tabs: LeaderboardType[] = ["charm", "rich", "call"];

const LeaderboardPage = () => {
  const { type = "charm" } = useParams<{ type: LeaderboardType }>();
  const navigate = useNavigate();

  const [weekFilter, setWeekFilter] = useState<WeekFilter>("current");

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-400 to-orange-400 p-4 text-white">
      {/* ---------------- TABS ---------------- */}
      <div className="flex justify-around mb-4">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => navigate(`/leaderboard/${tab}`)}
            className={`pb-2 text-sm font-semibold capitalize ${
              type === tab
                ? "border-b-2 border-yellow-300 text-yellow-300"
                : "opacity-70"
            }`}
          >
            Top {tab}
          </button>
        ))}
      </div>

      {/* ---------------- WEEK FILTER ---------------- */}
      <div className="flex justify-center gap-3 mb-3">
        <button
          onClick={() => setWeekFilter("current")}
          className={`px-4 py-1 rounded-full text-xs font-semibold ${
            weekFilter === "current"
              ? "bg-yellow-400 text-black"
              : "bg-white/20"
          }`}
        >
          THIS WEEK
        </button>

        <button
          onClick={() => setWeekFilter("previous")}
          className={`px-4 py-1 rounded-full text-xs font-semibold ${
            weekFilter === "previous"
              ? "bg-yellow-400 text-black"
              : "bg-white/20"
          }`}
        >
          LAST WEEK
        </button>
      </div>

      {/* ---------------- TIMER / LABEL ---------------- */}
      <div className="flex justify-between items-center text-xs opacity-80 mb-4 px-1">
        <span>
          {weekFilter === "current" ? "This Week" : "Last Week"}
        </span>
        <span>3D: 12:47:26</span>
      </div>

      {/* ---------------- CONTENT ---------------- */}
      <LeaderboardList type={type} weekFilter={weekFilter} />
    </div>
  );
};

export default LeaderboardPage;
