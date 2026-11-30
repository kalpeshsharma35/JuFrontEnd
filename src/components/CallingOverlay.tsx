import { useState } from "react";
import { Speaker, Phone } from "lucide-react";
import { useCall } from "@/context/CallContext";

interface CallingOverlayProps {
  isCalling: boolean;
}

const CallingOverlay = ({ isCalling }: CallingOverlayProps) => {
  const { hostData, handleExitRoom, toggleMic, isMicOn } = useCall();
  const [speakerOn, setSpeakerOn] = useState(true);

  if (!isCalling || !hostData) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-[9999] flex flex-col items-center justify-center text-white p-4">
      <div className="text-center mb-8">
        <p className="text-xl">📞 Calling {hostData.name}...</p>
      </div>

      {/* Call Controls */}
      <div className="flex gap-6">
        {/* Speaker toggle */}
        <button
          onClick={() => setSpeakerOn(!speakerOn)}
          className="flex flex-col items-center bg-white/20 p-4 rounded-full hover:bg-white/30"
        >
          <Speaker size={24} className={`${speakerOn ? "text-green-400" : "text-gray-400"}`} />
          <span className="text-xs mt-1">{speakerOn ? "Speaker On" : "Speaker Off"}</span>
        </button>

        {/* Mic toggle */}
        <button
          onClick={toggleMic}
          className="flex flex-col items-center bg-white/20 p-4 rounded-full hover:bg-white/30"
        >
          <Phone size={24} className={`${isMicOn ? "text-green-400" : "text-red-400"}`} />
          <span className="text-xs mt-1">{isMicOn ? "Mic On" : "Mic Off"}</span>
        </button>

        {/* End call */}
        <button
          onClick={handleExitRoom}
          className="flex flex-col items-center bg-red-600 p-4 rounded-full hover:bg-red-500"
        >
          <Phone size={24} className="text-white rotate-180" />
          <span className="text-xs mt-1">End Call</span>
        </button>
      </div>
    </div>
  );
};

export default CallingOverlay;
