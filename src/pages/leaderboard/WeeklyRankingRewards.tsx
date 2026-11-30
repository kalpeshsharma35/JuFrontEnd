import { useState } from "react";
import { useNavigate } from "react-router-dom";
import coinIcon from "@/assets/coin.png";
/* ----------------------------------
   Tabs
---------------------------------- */
const TABS = ["Charm", "Rich", "Call", "Agency"];

/* ----------------------------------
   Static Reward Data (replace with API)
---------------------------------- */
const REWARDS = [
  { rank: 1, coins: 200000 },
  { rank: 2, coins: 100000 },
  { rank: 3, coins: 80000 },
  { rank: 4, coins: 70000 },
  { rank: 5, coins: 60000 },
  { rank: 6, coins: 50000 },
  { rank: 7, coins: 40000 },
  { rank: 8, coins: 30000 },
  { rank: 9, coins: 20000 },
  { rank: 10, coins: 10000 },
];

export default function WeeklyRankingRewards() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("Agency");

  return (
    <div className="min-h-screen bg-gray-100 max-w-md mx-auto px-3 py-4">

      {/* ---------------- Header ---------------- */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-xl font-semibold active:scale-95"
        >
          ←
        </button>
        <h1 className="text-lg font-semibold">Ranking Rewards</h1>
      </div>

      {/* ---------------- Tabs ---------------- */}
      <div className="flex justify-around mb-4 text-sm">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-1 transition-all ${
              activeTab === tab
                ? "text-black font-semibold border-b-2 border-black"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ---------------- Card ---------------- */}
      <div className="bg-white rounded-xl shadow-sm px-4 py-3">
        <h2 className="text-center font-medium mb-3">
          Weekly Ranking Rewards
        </h2>

        <ul className="divide-y text-sm">
          {REWARDS.map(item => (
            <li
              key={item.rank}
              className="flex items-center justify-between py-2"
            >
              <span className="text-gray-700">
                Top {item.rank}
              </span>

              <span className="flex items-center gap-1 font-semibold text-gray-800">
              <img src={coinIcon} alt="coin" className="w-4 h-4" />
                {item.coins.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- Footer ---------------- */}
      <p className="text-xs text-gray-500 mt-3 leading-relaxed">
        • Agency rank is based on the weekly incomes from all the anchors.
        <br />
        • The ranking updating is subjected to 00:00 (GMT +5:30).
      </p>

      {/* ---------------- Debug (optional) ---------------- */}
      <p className="text-xs text-center text-gray-400 mt-2">
        Active Tab: {activeTab}
      </p>
    </div>
  );
}
