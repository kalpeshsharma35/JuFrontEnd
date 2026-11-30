import { motion, AnimatePresence } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { Phone } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

const LoginDrawer = ({ showLogin, setShowLogin }: { showLogin: boolean; setShowLogin: (v: boolean) => void }) => {
  const { loginWithGoogle, user, loading, error } = useAuth();

  useEffect(() => {
    if (user && showLogin) setShowLogin(false); // Auto-close when logged in
  }, [user, showLogin, setShowLogin]);

  return (
    <AnimatePresence>
      {showLogin && (
        <>
          {/* Overlay */}
          <motion.div
            onClick={() => setShowLogin(false)}
            className="fixed inset-0 bg-black/60 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed bottom-0 left-0 w-full bg-gradient-to-b from-purple-500 via-indigo-500 to-blue-500 rounded-t-2xl p-6 z-50 shadow-lg text-center"
          >
            <button
              onClick={() => setShowLogin(false)}
              className="absolute top-4 right-4 text-white text-xl"
            >
              ✕
            </button>

            <img src="/logo.png" alt="App Logo" className="mx-auto h-12 mb-3" />
            <h2 className="text-xl font-bold text-white mb-1">Welcome!</h2>
            <p className="text-white/80 text-sm mb-4">Sign in to continue</p>

            {/* Google Login */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={loginWithGoogle}
              disabled={loading}
              className={`w-full py-3 rounded-full flex items-center justify-center gap-3 font-medium shadow-md transition ${
                loading ? "bg-gray-300 cursor-not-allowed" : "bg-white text-gray-800 hover:bg-gray-100"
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

            {error && <p className="text-red-300 text-sm mt-3 bg-white/20 p-2 rounded-lg">{error}</p>}

            {/* Phone Login */}
            <motion.button
              whileTap={{ scale: 0.97 }}
              className="w-full mt-3 bg-yellow-400 text-gray-900 py-3 rounded-full flex items-center justify-center gap-3 font-medium shadow-md hover:bg-yellow-500 transition"
            >
              <Phone size={20} /> Use phone number
            </motion.button>

            <p className="text-xs text-white/80 mt-4 leading-snug">
              By logging in, you confirm that you are over 18 and agree to our{" "}
              <a href="#" className="underline font-medium">User Agreement</a> and{" "}
              <a href="#" className="underline font-medium">Privacy Policy</a>.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LoginDrawer;
