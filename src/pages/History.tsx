import React, { useState, useEffect, useCallback, useRef } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FiPhoneCall, FiGift, FiDollarSign } from "react-icons/fi";
import axiosInstance from "@/components/utils/axios";
import { withAuth } from "@/hoc/withAuth";

const HistoryPage = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [history, setHistory] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // ✅ Fetch History API
  const fetchHistory = async (pageNum = 1, append = false) => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `/wallet/transactions?limit=10&page=${pageNum}`
      );
      const { data, lastPage: totalPages } = res.data;
      setHistory((prev) => (append ? [...prev, ...data] : data));
      setLastPage(totalPages || 1);
    } catch (err) {
      console.error("❌ Failed to fetch history:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Infinite Scroll
  const lastItemRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && page < lastPage) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchHistory(nextPage, true);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [loading, page, lastPage]
  );

  useEffect(() => {
    fetchHistory(1);
  }, []);

  // ✅ Filter Logic
  const mapTypeToTab = (type: string) => {
    if (type.includes("gift")) return "gift";
    if (type.includes("call")) return "call";
    if (type.includes("coin")) return "coin";
    return "all";
  };

  const filteredData =
    activeTab === "all"
      ? history
      : history.filter((item) => mapTypeToTab(item.type) === activeTab);

  const isCredit = (item: any) => item.to_wallet === "recharge_wallet";

  return (
    <div className="">
    {/* ✅ No padding on mobile, add only on md+ */}
    <div className="px-4 sm:px-6 pt-0 md:pt-24 pb-20 md:pb-24 max-w-2xl mx-auto">
      {/* ✅ Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-4 bg-white/10 backdrop-blur-md rounded-full p-1 mb-4 md:mb-6 shadow-lg">
          <TabsTrigger value="all" className="rounded-full text-sm">All</TabsTrigger>
          <TabsTrigger value="call" className="rounded-full text-sm">Calls</TabsTrigger>
          <TabsTrigger value="gift" className="rounded-full text-sm">Gifts</TabsTrigger>
          <TabsTrigger value="coin" className="rounded-full text-sm">Coins</TabsTrigger>
        </TabsList>
  
        {/* ✅ Transaction List */}
        <TabsContent value={activeTab} className="space-y-3 md:space-y-4">
          {filteredData.length > 0 ? (
            filteredData.map((item, idx) => (
              <div
                key={item.id}
                ref={idx === filteredData.length - 1 ? lastItemRef : null}
                className="flex items-center justify-between bg-white/10 backdrop-blur-md p-4 rounded-xl shadow-md hover:scale-[1.02] transition-transform"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20">
                    {mapTypeToTab(item.type) === "call" && <FiPhoneCall className="text-pink-400 text-lg" />}
                    {mapTypeToTab(item.type) === "gift" && <FiGift className="text-yellow-300 text-lg" />}
                    {mapTypeToTab(item.type) === "coin" && <FiDollarSign className="text-green-400 text-lg" />}
                  </div>
                  <div>
                    <p className="font-semibold capitalize">
                      {item.type.replace("_", " ")} - {item.metadata?.quantity || 1}x
                    </p>
                    <p className="text-xs text-gray-300">{new Date(item.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <p className={`font-semibold ${isCredit(item) ? "text-green-400" : "text-red-400"}`}>
                  {isCredit(item) ? `+${item.amount}` : `-${item.amount}`}
                </p>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-300 mt-6">No history available</p>
          )}
          {loading && <p className="text-center text-gray-300 mt-4">Loading...</p>}
        </TabsContent>
      </Tabs>
    </div>
  </div>
  
  );
};

export default withAuth(HistoryPage);
