// src/components/AppDownloadPopup.tsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  reason?: string; // why popup is shown (e.g., "permission-denied")
}

const AppDownloadPopup: React.FC<Props> = ({ isOpen, onClose, reason }) => {
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleDownload = () => {
    window.open(
      "https://play.google.com/store/apps/details?id=your.app.id",
      "_blank"
    );
  };

  const handleOpenPermissions = () => {
    if (/android/i.test(navigator.userAgent)) {
      // Android Chrome/Edge
      window.open("chrome://settings/content/camera", "_blank");
    } else if (/iphone|ipad/i.test(navigator.userAgent)) {
      alert(
        "⚠️ To allow camera & mic on iPhone/iPad:\nGo to Settings > Safari > Camera & Microphone > Allow"
      );
    } else {
      alert("⚠️ Please check your browser's camera & microphone settings.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-gradient-to-b from-black/70 to-black/90 flex items-center justify-center z-50 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <motion.div
            className="bg-black/90 rounded-2xl w-full max-w-md sm:max-w-lg lg:max-w-xl p-6 sm:p-8 text-center shadow-2xl border border-pink-500/30 relative"
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            {/* Mobile warning title */}
            {reason === "permission-denied" && (
              <h2 className="text-xl sm:hidden font-bold text-pink-500 mb-4">
                ⚠️ Camera/Microphone Blocked
              </h2>
            )}

            <div className="sm:flex sm:items-start sm:gap-6">
              {/* Permission Box */}
              {reason === "permission-denied" && (
                <div className="flex-1 p-4 bg-yellow-100 border border-yellow-300 rounded-lg text-left mb-4 sm:mb-0">
                <h3 className="text-lg sm:text-xl font-semibold text-yellow-800 mb-2">
                  Camera & Microphone Access Needed
                </h3>
                <p className="text-sm sm:text-base text-yellow-700 mb-2">
                  Please follow these steps to enable permissions:
                </p>
                <ul className="list-decimal list-inside text-sm sm:text-base text-yellow-800 space-y-1 mb-4">
                  <li>Click the <strong>lock icon 🔒</strong> in your browser’s address bar.</li>
                  <li>Find <strong>Camera</strong> and <strong>Microphone</strong>.</li>
                  <li>Select <strong>Allow</strong>.</li>
                  <li>Refresh this page.</li>
                </ul>
                <button
                  onClick={() => window.location.reload()}
                  className="bg-yellow-500 text-black w-full sm:w-auto px-4 py-2 rounded-full font-medium hover:bg-yellow-600 transition"
                >
                  Refresh & Try Again
                </button>
              </div>
              )}

              {/* Main Content */}
              <div className="flex-1 flex flex-col gap-3 justify-center">
                {/* Desktop warning title */}
                {reason === "permission-denied" && (
                  <h2 className="hidden sm:block text-2xl font-bold text-pink-500 mb-4">
                    ⚠️ Camera/Microphone Blocked
                  </h2>
                )}

                {reason !== "permission-denied" && (
                  <h2 className="text-2xl font-bold text-pink-500 mb-4">
                    📱 Get the Best Experience
                  </h2>
                )}

                <p className="text-gray-300 text-sm sm:text-base mb-6">
                  {reason === "permission-denied"
                    ? "Your browser has blocked access to your camera or microphone. Please allow permissions or download our app for the best experience."
                    : "For smoother video calls, faster chats, and exclusive features, we recommend downloading our mobile app."}
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={handleDownload}
                    className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-full font-medium hover:from-pink-600 hover:to-purple-600 transition"
                  >
                    Download App
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full sm:w-auto px-6 py-3 rounded-full font-medium border border-gray-500 text-gray-300 hover:bg-white/10 transition"
                  >
                    Continue in Browser
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AppDownloadPopup;
