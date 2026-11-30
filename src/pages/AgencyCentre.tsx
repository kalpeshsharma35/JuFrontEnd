import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/components/utils/axios";

interface HostIncome {
  id: string;
  name: string;
  avatar: string;
  totalIncome: number;
  callIncome: number;
  giftIncome: number;
  usdValue: number;
  weeklyIncome?: number;
  monthlyIncome?: number;
  date?: string; // 🔹 for custom/real filtering
}

type FilterType = "weekly" | "monthly" | "custom";
type SubFilter = "previous" | "current" | "next";

const AgencyCentre = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [agencyIncome, setAgencyIncome] = useState(0);
  const [commission, setCommission] = useState(15);

  // 🔹 Filters
  const [filterType, setFilterType] = useState<FilterType>("weekly");
  const [subFilter, setSubFilter] = useState<SubFilter>("current");
  const [customRange, setCustomRange] = useState<{ from: string; to: string }>({
    from: "",
    to: "",
  });

  const [hosts, setHosts] = useState<HostIncome[]>([
    {
      id: "1",
      name: "Ananya Sharma",
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      totalIncome: 135300,
      callIncome: 1300,
      giftIncome: 134000,
      usdValue: 13.53,
      weeklyIncome: 5000,
      monthlyIncome: 25000,
      date: "2025-08-20",
    },
    {
      id: "2",
      name: "Rohit Verma",
      avatar: "https://randomuser.me/api/portraits/men/32.jpg",
      totalIncome: 17500,
      callIncome: 17500,
      giftIncome: 0,
      usdValue: 1.75,
      weeklyIncome: 3000,
      monthlyIncome: 12000,
      date: "2025-08-15",
    },
    {
      id: "3",
      name: "Sneha Kapoor",
      avatar: "https://randomuser.me/api/portraits/women/68.jpg",
      totalIncome: 25000,
      callIncome: 8000,
      giftIncome: 17000,
      usdValue: 5.5,
      weeklyIncome: 4000,
      monthlyIncome: 15000,
      date: "2025-07-10",
    },
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get("/agency/income-summary");
        const { agencyIncome, commission, hosts } = res.data.data;
        setAgencyIncome(agencyIncome);
        setCommission(commission);
        setHosts(hosts);
      } catch (err) {
        console.error("Error fetching agency data:", err);
      }
    };

    // fetchData(); // 🔹 Uncomment when backend ready
  }, []);

  // 🔹 Compute range label
  const getRangeLabel = () => {
    const now = new Date();

    if (filterType === "weekly") {
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      if (subFilter === "previous") {
        startOfWeek.setDate(startOfWeek.getDate() - 7);
        endOfWeek.setDate(endOfWeek.getDate() - 7);
      } else if (subFilter === "next") {
        startOfWeek.setDate(startOfWeek.getDate() + 7);
        endOfWeek.setDate(endOfWeek.getDate() + 7);
      }

      return `Week of ${startOfWeek.toLocaleDateString()} – ${endOfWeek.toLocaleDateString()}`;
    }

    if (filterType === "monthly") {
      let month = now.getMonth();
      let year = now.getFullYear();
      if (subFilter === "previous") month -= 1;
      if (subFilter === "next") month += 1;
      const date = new Date(year, month, 1);
      return date.toLocaleString("default", { month: "long", year: "numeric" });
    }

    if (filterType === "custom" && customRange.from && customRange.to) {
      return `${customRange.from} – ${customRange.to}`;
    }

    return "";
  };

  // 🔹 Calculate incomes
  const totalHostIncome =
    filterType === "weekly"
      ? hosts.reduce((sum, h) => sum + (h.weeklyIncome || 0), 0)
      : filterType === "monthly"
      ? hosts.reduce((sum, h) => sum + (h.monthlyIncome || 0), 0)
      : hosts.reduce((sum, h) => sum + h.totalIncome, 0);

  const agencyShare = (totalHostIncome * commission) / 100;

  const filteredHosts = hosts.map((h) => ({
    ...h,
    displayIncome:
      filterType === "weekly"
        ? h.weeklyIncome || 0
        : filterType === "monthly"
        ? h.monthlyIncome || 0
        : h.totalIncome,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-500 to-orange-400 text-white p-4 sm:p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Agency Centre</h1>
        <Button
          variant="secondary"
          className="bg-white text-pink-600 font-semibold"
        >
          My Hosts
        </Button>
      </div>

      {/* Invite Section */}
      <Card className="bg-white/10 border-0 text-center rounded-2xl p-6 shadow-lg mb-6">
        <h2 className="text-lg font-semibold mb-2">
          INVITE YOUR FRIEND TO BECOME A HOST
        </h2>
        <p className="text-sm text-white/80 mb-4">
          अपने दोस्त को होस्ट बनने का मौका दें
        </p>
        <p className="text-sm mb-3">
          Agency ID: <span className="font-bold">{user?.agencyId}</span>
        </p>
        <Button className="bg-yellow-400 text-black font-semibold rounded-full px-6 py-2">
          Invite Your Friend
        </Button>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-3 items-center">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as FilterType)}
          className="bg-white/20 text-white px-3 py-2 rounded-lg"
        >
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="custom">Custom</option>
        </select>

        {filterType === "weekly" && (
          <select
            value={subFilter}
            onChange={(e) => setSubFilter(e.target.value as SubFilter)}
            className="bg-white/20 text-white px-3 py-2 rounded-lg"
          >
            <option value="previous">Previous Week</option>
            <option value="current">Current Week</option>
            <option value="next">Next Week</option>
          </select>
        )}

        {filterType === "monthly" && (
          <select
            value={subFilter}
            onChange={(e) => setSubFilter(e.target.value as SubFilter)}
            className="bg-white/20 text-white px-3 py-2 rounded-lg"
          >
            <option value="previous">Previous Month</option>
            <option value="current">Current Month</option>
            <option value="next">Next Month</option>
          </select>
        )}

        {filterType === "custom" && (
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={customRange.from}
              onChange={(e) =>
                setCustomRange((prev) => ({ ...prev, from: e.target.value }))
              }
              className="bg-white/20 text-white px-3 py-2 rounded-lg w-[150px] min-w-0"
            />
            <span className="text-white">to</span>
            <input
              type="date"
              value={customRange.to}
              onChange={(e) =>
                setCustomRange((prev) => ({ ...prev, to: e.target.value }))
              }
              className="bg-white/20 text-white px-3 py-2 rounded-lg w-[150px] min-w-0"
            />
          </div>
        )}
      </div>

      {/* Income Summary */}
      <Card className="bg-white/10 border-0 rounded-2xl p-6 shadow-lg mb-6">
        <p className="text-sm text-center text-white/70 mb-2">
          {getRangeLabel()}
        </p>
        <div className="flex justify-between text-sm">
          <div>
            <p className="text-white/70">Host Income</p>
            <p className="font-bold">${totalHostIncome.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-white/70">Commission</p>
            <p className="font-bold">{commission}%</p>
          </div>
          <div>
            <p className="text-white/70">Agency Income</p>
            <p className="font-bold">${agencyShare.toFixed(2)}</p>
          </div>
        </div>
      </Card>

      {/* Host List */}
      <div>
        <h3 className="font-semibold mb-3">Anchor Income Details</h3>
        <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
          {filteredHosts.map((host) => (
            <Card
              key={host.id}
              onClick={() => navigate(`/agency/hosts/${host.id}`)}
              className="bg-white/10 border-0 rounded-2xl p-4 flex justify-between items-center cursor-pointer hover:bg-white/20 transition"
            >
              <div className="flex items-center gap-3">
                <img
                  src={host.avatar}
                  alt={host.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold">{host.name}</p>
                  <p className="text-xs text-white/70">ID: {host.id}</p>
                  <div className="flex gap-3 text-xs mt-1 text-white/80">
                    <span>🌟 {host.displayIncome}</span>
                    <span>📞 {host.callIncome}</span>
                    <span>🎁 {host.giftIncome}</span>
                  </div>
                </div>
              </div>
              <p className="font-bold">${host.usdValue.toFixed(2)}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AgencyCentre;
