import React, { useEffect, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import LoginPopup from "@/components/LoginPopup";
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const LandingPage = () => {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const scrollAnimation = useAnimation();
  useEffect(() => {
    scrollAnimation.start({
      x: ["0%", "-100%"], // Move from 0% to -100%
      transition: {
        x: {
          repeat: Infinity,
          repeatType: "loop",
          duration: 20,
          ease: "linear",
        },
      },
    });
  }, [scrollAnimation]);
  // Function to handle protected button click
  const handleProtectedClick = () => {
    if (!user) {
      setShowLoginModal(true);
    } else {
      // Proceed with action, e.g., navigate or open app
      console.log("User is logged in");
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/justu-bg.png')",
        }}
      />
      {/* Background Video */}
      {/* <video
        className="absolute top-0 left-0 w-full h-full object-cover"
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/path-to-your-video.mp4" type="video/mp4" />
      </video> */}

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px]" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center h-full px-4">
        {/* Top Logo + App Button */}
        <motion.div
          className="flex items-center justify-between w-full max-w-6xl absolute top-6 px-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-pink-500 font-bold text-2xl">justu</div>
          <button className="border border-white text-white px-4 py-2 rounded-full text-sm">
            Justu App
          </button>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          className="text-white text-4xl md:text-5xl font-bold mb-4 leading-tight"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.8 }}
        >
          Catch the Live Vibe.
        </motion.h1>

        {/* Subtext */}
        <motion.p
          className="text-white text-lg md:text-xl mb-8 max-w-2xl"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Instant video, real connections, and trending moments — all in one app
        </motion.p>

        {/* Main Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-3 w-full max-w-md mx-auto mb-8"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <button
            onClick={handleProtectedClick}
            className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-full font-medium"
          >
            Log in / Sign up
          </button>
          {/* <button className="w-full sm:w-auto bg-white text-black px-6 py-3 rounded-full font-medium">
            Get Justu App
          </button> */}
        </motion.div>

        {/* Trending Section */}

        {/* Bottom Buttons */}
        <motion.div
          className="absolute bottom-4 left-0 w-full flex flex-col sm:flex-row gap-2 px-4 sm:px-0 sm:justify-center"
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ duration: 0.8, delay: 0.8 }}
        >
          <button className="w-full sm:w-auto bg-gradient-to-r from-orange-400 to-pink-500 text-white px-6 py-3 rounded-full font-medium">
            Get Justu NOW (Coming Soon)
          </button>
          <button className="w-full sm:w-auto bg-cyan-400 text-white px-6 py-3 rounded-full font-medium">
            Download (Coming Soon)
          </button>
        </motion.div>
      </div>
      {showLoginModal && (
        <LoginPopup
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </div>
  );
};

export default LandingPage;
