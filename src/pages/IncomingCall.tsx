import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPhoneAlt, FaPhoneSlash } from "react-icons/fa";
import VideoCallPlayer from "@/components/VideoCallPlayer";
import TopUpDrawer from "@/components/TopUpDrawer";

type LocationState = {
  host?: {
    host_name: string;
    profile_image_url?: string;
    host_id: number;
    video_url?: string;
  };
};

export default function IncomingCall() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const host = state?.host;

  const [callAccepted, setCallAccepted] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);

  const hostName = host?.host_name || "Unknown Caller";
  const profileImageUrl =
    host?.profile_image_url ||
    "https://randomuser.me/api/portraits/women/65.jpg";
  const remoteVideoUrl = host?.video_url || "/fake-video.mp4";
  
  const CALL_DURATION = 15; // seconds
  const TOP_UP_BEFORE_END = 5; // seconds before call ends to show drawer

  const handleAccept = () => setCallAccepted(true);
  const handleDecline = () => navigate("/");

  // Called when call fully ends
  const handleCallEnd = () => {
    setShowTopUp(true);
  };

  // Called when TopUpDrawer closes
  const handleTopUpClose = () => {
    setShowTopUp(false);
    navigate("/"); // end call and go home
  };

  // Auto-show TopUpDrawer a few seconds before call ends
  useEffect(() => {
    if (callAccepted) {
      const timer = setTimeout(() => {
        setShowTopUp(true);
      }, (CALL_DURATION - TOP_UP_BEFORE_END) * 1000);

      return () => clearTimeout(timer);
    }
  }, [callAccepted]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Background image with blur */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        style={{
          backgroundImage: `url(${profileImageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(10px)",
        }}
      ></div>

      {!callAccepted ? (
        <div className="flex flex-col items-center justify-center text-white px-4 h-full relative z-10">
          <div className="relative w-36 h-36 mb-4">
            <div className="absolute inset-0 rounded-full animate-ping bg-pink-500 opacity-40 z-0"></div>
            <div className="absolute inset-1 rounded-full animate-pulse bg-pink-400 opacity-30 z-0"></div>
            <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-pink-500 shadow-lg z-10">
              <img
                src={profileImageUrl}
                alt="Caller"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <h2 className="text-xl font-semibold">Incoming Video Call</h2>
          <p className="text-sm text-gray-300">
            From: <strong>{hostName}</strong>
          </p>

          <div className="absolute bottom-6 left-0 w-full flex justify-center gap-20">
            <button
              onClick={handleAccept}
              className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg"
            >
              <FaPhoneAlt size={20} />
            </button>
            <button
              onClick={handleDecline}
              className="bg-red-500 hover:bg-red-600 text-white p-4 rounded-full shadow-lg"
            >
              <FaPhoneSlash size={20} />
            </button>
          </div>
        </div>
      ) : (
        <>
          <VideoCallPlayer
            remoteStreamUrl={remoteVideoUrl}
            selfStreamUrl="/fake-self-video.mp4"
            callDuration={CALL_DURATION}
            onCallEnd={handleCallEnd}
          />
          {showTopUp && (
            <TopUpDrawer
              isOpen={showTopUp}
              onClose={handleTopUpClose}
            />
          )}
        </>
      )}
    </div>
  );
}
