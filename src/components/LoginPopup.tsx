import { motion, AnimatePresence } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { Phone, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { createPortal } from "react-dom";

const LoginPopup = ({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) => {
  const { loginWithGoogle, user, loading, error } = useAuth();
  const isDesktop = useIsDesktop();

  // Auto-close when user logs in
  useEffect(() => {
    if (user && isOpen) onClose();
  }, [user, isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <AnimatePresence>
      <>
        {/* Background Overlay */}
        <motion.div
          className="fixed inset-0 bg-black/70 z-[9999]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Desktop Popup */}
        {isDesktop ? (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 flex items-center justify-center z-[10000]"
          >
            <div className="relative rounded-2xl p-6 w-[90%] max-w-sm text-center shadow-2xl overflow-hidden">
              {/* Background Image */}
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: "url('/justu-bg.png')",
                }}
              />

              {/* Dark Overlay */}
              <div className="absolute inset-0 bg-black/40" />

              {/* Content */}
              <div className="relative z-10">
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 p-2 rounded-full transition"
                >
                  <X size={20} className="text-white" />
                </button>
                <img
                  src="/logo.png"
                  alt="App Logo"
                  className="mx-auto h-12 mb-3"
                />
                <h2 className="text-2xl font-bold text-white mb-1">
                  Welcome Back!
                </h2>
                <p className="text-white/80 text-sm mb-5">
                  Sign in to continue
                </p>

                {/* Google Login */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={loginWithGoogle}
                  disabled={loading}
                  className={`w-full py-3 rounded-full flex items-center justify-center gap-3 font-medium shadow-md transition ${
                    loading
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-white text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <FcGoogle size={20} /> Continue with Google
                    </>
                  )}
                </motion.button>

                {/* Error */}
                {error && (
                  <p className="text-red-300 text-sm mt-3 bg-white/20 p-2 rounded-lg">
                    {error}
                  </p>
                )}

                {/* Phone Login */}
                {/* <motion.button
                whileTap={{ scale: 0.97 }}
                className="w-full mt-3 bg-yellow-400 text-gray-900 py-3 rounded-full flex items-center justify-center gap-3 font-medium shadow-md hover:bg-yellow-500 transition"
              >
                <Phone size={20} /> Use phone number
              </motion.button> */}

                <p className="text-xs text-white/80 mt-4 px-4 leading-snug">
                  By logging in, you confirm that you are over 18 and agree to
                  our{" "}
                  <a
                    href="/user-agreement"
                    className="underline font-medium"
                    target="_blank"
                  >
                    User Agreement
                  </a>{" "}
                  and{" "}
                  <a
                    href="/privacy-policy"
                    className="underline font-medium"
                    target="_blank"
                  >
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Mobile: Full-Screen Drawer */
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[10000] flex flex-col overflow-hidden"
          >
            {/* Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url('/justu-bg.png')",
              }}
            />

            {/* Dark Overlay */}
            <div className="absolute inset-0 bg-black/40" />

            {/* Content */}
            <div className="relative z-10 flex flex-col h-full">
              {/* Header with Close Button */}
              <div className="flex justify-between items-center p-4">
                <img src="/logo.png" alt="App Logo" className="h-8" />
                <button
                  onClick={onClose}
                  className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition"
                >
                  <X size={22} className="text-white" />
                </button>
              </div>

              <div className="flex-1 px-6 py-4 flex flex-col justify-center text-center">
                <h2 className="text-xl font-bold text-white mb-2">
                  Welcome Back!
                </h2>
                <p className="text-white/80 text-sm mb-6">
                  Sign in to continue
                </p>

                {/* Google Login */}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={loginWithGoogle}
                  disabled={loading}
                  className={`w-full py-3 rounded-full flex items-center justify-center gap-3 font-medium shadow-md transition ${
                    loading
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-white text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <FcGoogle size={20} /> Continue with Google
                    </>
                  )}
                </motion.button>

                <p className="text-xs text-white/80 mt-4 px-2 leading-snug">
                  By logging in, you confirm that you are over 18 and agree to
                  our{" "}
                  <a
                    href="/user-agreement"
                    className="underline font-medium"
                    target="_blank"
                  >
                    User Agreement
                  </a>{" "}
                  and{" "}
                  <a
                    href="/privacy-policy"
                    className="underline font-medium"
                    target="_blank"
                  >
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </>
    </AnimatePresence>,
    document.body // ✅ Portal ensures it's outside stacking contexts
  );
};

export default LoginPopup;
