import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Video, Phone, PhoneIcon } from "lucide-react";
import { useCall } from "@/context/CallContext";
interface HostCardProps {
  host: any;
  index?: number;
}

const HostCard = ({ host, index = 0 }: HostCardProps) => {
  console.log("Rendering HostCard for host:", host);
  const [loaded, setLoaded] = useState(false);
  const { startCall } = useCall();
  const navigate = useNavigate();
  // Decide the target route based on host status
  const targetRoute =
    host.status === "Live"
      ? `/livestream/${host.host_unique_id}`
      : `/host-profile/${host.host_unique_id}`;
  console.log("HostCard - host:", host);
  
  const handleCallClick = () => {
    startCall(host, () => {
      navigate(`/videocall/${host.host_unique_id}`, { state: host });
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="relative"
    >
      <Link
        to={targetRoute}
        state={{ host }} // pass the full host object
        className="group block rounded-2xl shadow-lg relative overflow-hidden border-2 border-transparent hover:border-pink-500 transition-all duration-500 hover:scale-105"
      >
        {!loaded && (
          <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-purple-700/30 to-purple-400/20 rounded-2xl z-0" />
        )}

        <img
          src={host.profile_photo}
          alt={host.name}
          onLoad={() => setLoaded(true)}
          className={`w-full h-auto aspect-[3/5] object-cover transition-transform duration-500 rounded-2xl group-hover:scale-110 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />

        {host.status && (
          <div
            className={`absolute top-2 left-2 z-10 flex items-center gap-1 text-white text-xs px-2 py-0.5 rounded-full shadow-md ${
              host.status === "Live"
                ? "bg-pink-600"
                : host.status === "Online"
                ? "bg-green-600"
                : "bg-yellow-600"
            }`}
          >
            {/* Status Icon */}
            {host.status === "Live" && (
              <>
                <span className="w-2 h-2 bg-green-300 rounded-full animate-ping"></span>
                <span className="relative w-2 h-2 bg-green-500 rounded-full" />
              </>
            )}
            {host.status === "Online" && (
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            )}
            {host.status === "Buys" && (
              <span className="w-2 h-2 bg-yellow-400 rounded-full" />
            )}

            {/* Status Text */}
            <span>{host.status}</span>
          </div>
          // <div className="absolute top-2 left-2 z-10 flex items-center gap-1 text-white text-xs px-2 py-0.5 rounded-full shadow-md bg-green-600">
          // <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
          // <span>Online</span>
        // </div>
        )}
      </Link>
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent text-white rounded-b-2xl z-10 flex items-center justify-between">
        <div>
          <h2 className="text-sm sm:text-base font-semibold truncate">
            {host.name}
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 truncate">
            {host.country}
          </p>
          <p className="text-xs sm:text-sm text-pink-300 font-medium">
            ₹{host.call_rate} / min
          </p>
        </div>

        {/* Call Button */}
        <button
          onClick={handleCallClick}
          className="ml-2 bg-pink-500 hover:bg-pink-400 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2"
        >
          <PhoneIcon className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

export default HostCard;
