import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("popular");

  const liveRoutes = ["/liveroom", "/livestream", "/videocall"];
  const noHeaderMobileRoutes = ["/profile", "/history"];

  const isLivePage = liveRoutes.some((r) => location.pathname.startsWith(r));

  const isNoHeaderMobile = noHeaderMobileRoutes.some((r) =>
    location.pathname.startsWith(r)
  );
  const NO_PADDING_ROUTES = ["/messages", "/host-profile","profile"];
  // ✅ Chat / Messages page
  const isNoPaddingPage = NO_PADDING_ROUTES.some((route) =>
    location.pathname.startsWith(route)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f005c] via-[#5b0060] to-[#870160] text-white relative">
      {/* ================= DESKTOP HEADER ================= */}
      {!isLivePage && (
        <div className="hidden md:block sticky top-0 z-50">
          <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        </div>
      )}

      {/* ================= MAIN CONTENT ================= */}
      <main
        className={`flex-grow flex justify-center ${
          isLivePage
            ? "p-0"
            : isNoPaddingPage
            ? "px-0 pt-0 pb-0 md:px-4 md:pt-6 md:pb-0"
            : `
          px-0 md:px-4 md:pb-0
          pb-16
          ${isNoHeaderMobile ? "pt-5" : "pt-[70px]"}
          md:pt-6
        `
        }`}
      >
        <div className={isLivePage ? "w-full" : "w-full md:max-w-6xl"}>
          {children}
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      {!isLivePage && <Footer />}
    </div>
  );
};

export default AppLayout;
