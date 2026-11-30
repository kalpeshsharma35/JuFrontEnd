import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const AudioPermissionPopup: React.FC = () => {
  const [permissionGranted, setPermissionGranted] = useState(
    localStorage.getItem('audioEnabled') === 'true'
  );
  const [dismissed, setDismissed] = useState(
    localStorage.getItem('audioPromptDismissed') === 'true'
  );

  useEffect(() => {
    console.log('🔔 AudioPermissionPopup mounted');
  }, []);

  const handleEnableAudio = () => {
    const audio = new Audio('/sounds/ringtone.mp3');
    audio
      .play()
      .then(() => {
        audio.pause(); // Unlock audio context
        localStorage.setItem('audioEnabled', 'true');
        setPermissionGranted(true);
        console.log('🔊 Audio permission granted');
      })
      .catch((err) => {
        console.warn('Audio play blocked:', err);
      });
  };

  const handleDismiss = () => {
    localStorage.setItem('audioPromptDismissed', 'true');
    setDismissed(true);
  };

  // Don't show if already granted or dismissed
  if (permissionGranted || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 flex items-center justify-center p-4 z-50"
      >
        <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-sm">
          <p className="text-center text-lg mb-4">
            🔊 Would you like to enable sound for call notifications?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleEnableAudio}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg shadow-md transition"
            >
              Enable Sound
            </button>
            <button
              onClick={handleDismiss}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg shadow-md transition"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AudioPermissionPopup;
