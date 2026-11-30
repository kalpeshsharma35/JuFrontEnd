import { ArrowLeft } from "lucide-react";

const LiveHeader = ({
  joinees,
  onBack,
  onToggleSound,
}: {
  joinees: any[];
  onBack: () => void;
  onToggleSound: () => void;
}) => {
  return (
    <header className="absolute top-0 left-0 right-0 z-50 bg-transparent flex items-center justify-between px-4 py-4">
      {/* LEFT: Back Button + Joinees */}
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 rounded-full bg-black/40 hover:bg-black/60 transition"
          title="Back"
        >
          <ArrowLeft size={22} className="text-white" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {joinees.slice(0, 2).map((j, idx) => (
              <img
                key={idx}
                src={j.avatar}
                alt={j.name}
                className="w-8 h-8 rounded-full border-2 border-white"
              />
            ))}
          </div>
          <span className="text-white text-sm flex items-center gap-1">
            👁 {joinees.length}
          </span>
        </div>
      </div>

      {/* RIGHT: Sound Icon */}
      <div className="flex items-center">
        <button
          onClick={onToggleSound}
          className="text-white text-xl md:text-2xl hover:scale-110 transition"
          title="Toggle Sound"
        >
          🔊
        </button>
      </div>
    </header>
  );
};

export default LiveHeader;
