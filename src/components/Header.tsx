import { useAuth } from "@/hooks/useAuth";
import React, { useState, useEffect } from "react";
import LoginModal from "@/components/LoginPopup";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

const Header = ({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) => {
  const { user, logout } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { key: "discover", label: "Discover" },
    { key: "popular", label: "Popular" },
    { key: "nearby", label: "Nearby" },
    { key: "following", label: "Following" },
  ];

  // ✅ Auto-clear active tab if navigating to non-tab pages
  useEffect(() => {
    const isTabPage = location.pathname === "/";
    if (!isTabPage && activeTab !== "") {
      setActiveTab("");
    }
  }, [location.pathname, activeTab, setActiveTab]);

  // ✅ Handle tab click: activate tab and redirect home
  const handleTabClick = (tabKey: string) => {
    setActiveTab(tabKey);
    if (location.pathname !== "/") {
      navigate("/"); // Redirect to homepage
    }
  };

  return (
    <header
      className="hidden md:flex fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[85%] 
      bg-white/10 backdrop-blur-md rounded-full shadow-lg border border-white/20 
      items-center justify-between px-6 py-3 transition"
    >
      {/* ✅ Logo */}
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="Logo" className="h-8 w-8 rounded-full" />
      </div>

      {/* ✅ Tabs (Desktop Only) */}
      <div className="flex bg-white/10 rounded-full p-1 shadow-lg backdrop-blur-md">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabClick(tab.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              activeTab === tab.key
                ? "bg-gradient-to-r from-pink-500 to-orange-400 text-white shadow-md"
                : "text-gray-200 hover:bg-white/20"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ✅ User/Login Button */}
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <img
              src={user.profile_photo || "/default-avatar.jpg"}
              alt="Profile"
              className="w-10 h-10 rounded-full border-2 border-pink-500 cursor-pointer hover:scale-105 transition"
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="bg-transparent border-none shadow-none">
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="w-44 bg-white/10 backdrop-blur-md text-white rounded-xl shadow-lg border border-white/20"
              >
                <DropdownMenuItem asChild>
                  <Link to="/profile" onClick={() => setActiveTab("")} className="w-full block px-2 py-1">
                    👤 Profile
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/history" onClick={() => setActiveTab("")} className="w-full block px-2 py-1">
                    📜 History
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link to="/settings" onClick={() => setActiveTab("")} className="w-full block px-2 py-1">
                    ⚙️ Settings
                  </Link>
                </DropdownMenuItem>

                {/* ✅ Logout resets tab */}
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    setActiveTab("popular");
                    navigate("/"); // ✅ Redirect to homepage
                  }}
                  className="text-red-400"
                >
                  🚪 Logout
                </DropdownMenuItem>
              </motion.div>
            </AnimatePresence>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
          <button
            onClick={() => setShowLoginModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-pink-500 to-orange-400 rounded-full text-sm font-semibold hover:scale-105 transition"
          >
            Login / Sign Up
          </button>

          {/* ✅ Login Modal */}
          {showLoginModal && (
            <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
          )}
        </>
      )}
    </header>
  );
};

export default Header;
