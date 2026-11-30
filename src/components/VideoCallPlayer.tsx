// src/components/VideoCallPlayer.tsx
import React, { useEffect, useRef, useState } from "react";
import { FaPhoneSlash, FaMicrophone, FaMicrophoneSlash, FaVolumeUp, FaVideo, FaVideoSlash } from "react-icons/fa";
import Draggable from "react-draggable";

interface VideoCallPlayerProps {
  remoteStreamUrl: string; // host video
  selfStreamUrl: string;   // local camera preview
  callDuration?: number;   // in seconds
  onCallEnd: () => void;   // callback when call ends
}

export default function VideoCallPlayer({
  remoteStreamUrl,
  selfStreamUrl,
  callDuration = 30,
  onCallEnd,
}: VideoCallPlayerProps) {
  const [timeLeft, setTimeLeft] = useState(callDuration);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          onCallEnd();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [onCallEnd]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      {/* Remote video */}
      <video
        src={remoteStreamUrl}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
      />

      {/* Countdown Timer */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-black/40 text-white px-4 py-1 rounded-full font-medium">
        {Math.floor(timeLeft / 60).toString().padStart(2, "0")}:
        {(timeLeft % 60).toString().padStart(2, "0")}
      </div>

      {/* Self-preview draggable */}
      <Draggable>
        <div className="absolute bottom-24 right-4 w-28 h-36 border-2 border-white rounded-xl overflow-hidden shadow-lg z-20">
          {cameraOn ? (
            <video
              src={selfStreamUrl}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-600 flex items-center justify-center text-white text-sm">
              Camera Off
            </div>
          )}
        </div>
      </Draggable>

      {/* Bottom controls */}
      <div className="absolute bottom-6 left-0 w-full flex justify-center items-center gap-6">
        {/* Left controls */}
        <div className="flex gap-4">
          <button onClick={() => setMuted(prev => !prev)} className="bg-black/50 p-3 rounded-full">
            {muted ? <FaMicrophoneSlash color="white" /> : <FaMicrophone color="white" />}
          </button>

          <button onClick={() => setSpeakerOn(prev => !prev)} className="bg-black/50 p-3 rounded-full">
            <FaVolumeUp color={speakerOn ? "white" : "gray"} />
          </button>
        </div>

        {/* End Call */}
        <button onClick={onCallEnd} className="bg-red-600 p-5 rounded-full shadow-lg">
          <FaPhoneSlash size={24} color="white" />
        </button>

        {/* Right controls */}
        <div className="flex gap-4">
          <button onClick={() => setCameraOn(prev => !prev)} className="bg-black/50 p-3 rounded-full">
            {cameraOn ? <FaVideo color="white" /> : <FaVideoSlash color="white" />}
          </button>
        </div>
      </div>
    </div>
  );
}
