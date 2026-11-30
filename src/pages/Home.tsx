import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "https://starmate.co.in/api/livebroadcastList";

interface GroupData {
  owner_id: number;
  name: string;
  pic: string;
  announcement: string;
  total_earning: number;
  group_gen_id: number;
  game_id: number;
}

interface Host {
  user_id: number;
  profile_id: number;
  name: string;
  profile_image: string;
  call_price: number;
  call_rate: number;
  level: number;
  charm_level: number;
  rich_level: number;
  gender: string;
  group_id: string;
  dob: string;
  country_flag: string;
  language: string | null;
  about_user: string | null;
  tags: number;
  is_fly_gift: number;
  user_role: number;
  status: number;
  is_premium: number;
  myfollow_count: number;
  favorite_count: number;
  groupdata: GroupData;
}

interface ApiResponse {
  success: boolean;
  result: {
    current_page: number;
    data: Host[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
  error: any;
}

const Home = () => {
  const navigate = useNavigate();

  const [hosts, setHosts] = useState<Host[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /**
   * Join Live
   *
   * We only pass the host ID in the URL.
   *
   * Example:
   * /live/5546389
   *
   * The Live page can then use this ID to build
   * the Starmate RTMP/HLS stream URL.
   */
  const handleJoinLive = (host: Host) => {
    console.log("Joining live host:", {
      user_id: host.user_id,
      name: host.name,
    });

    navigate(`/livestream/${host.profile_id}`);
  };

  useEffect(() => {
    const fetchHosts = async () => {
      try {
        setLoading(true);
        setError("");

        const token = import.meta.env.VITE_STARMATE_API_TOKEN?.trim();

        if (!token) {
          throw new Error(
            "VITE_STARMATE_API_TOKEN is missing. Check your .env file."
          );
        }

        const response = await axios.get<ApiResponse>(API_URL, {
          params: {
            q: "",
            page: 1,
            per_page_records: 16,
            language_id: 0,
            type: "stream",
          },

          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        console.log(
          "FULL STARMATE API RESPONSE:",
          response.data
        );

        if (response.data?.success) {
          setHosts(response.data.result?.data || []);
        } else {
          setError(
            response.data?.error ||
              "Starmate API returned an error"
          );
        }
      } catch (err: any) {
        console.error("STARMATE API ERROR:", err);

        console.error(
          "STARMATE API ERROR RESPONSE:",
          err?.response?.data
        );

        setError(
          err?.response?.data?.message ||
            err?.response?.data?.error ||
            err?.message ||
            "Failed to fetch Starmate API"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHosts();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-lg">
          Loading live hosts...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white p-10">
        <div className="text-red-500 text-lg">
          Error: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-2xl font-bold mb-6">
          Live Hosts ({hosts.length})
        </h1>

        {hosts.length === 0 ? (
          <div className="text-gray-400">
            No live hosts found.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">

            {hosts.map((host) => (
              <div
                key={host.user_id}
                className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800"
              >

                {/* Profile Image */}
                <div className="relative aspect-[3/4] bg-zinc-800">

                  <img
                    src={host.profile_image}
                    alt={host.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />

                  {/* LIVE badge */}
                  <div className="absolute top-3 left-3">
                    <span className="bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                      LIVE
                    </span>
                  </div>

                  {/* Premium badge */}
                  {host.is_premium > 0 && (
                    <div className="absolute top-3 right-3">
                      <span className="bg-yellow-500 text-black text-xs font-bold px-2 py-1 rounded-full">
                        PRO
                      </span>
                    </div>
                  )}

                  {/* Bottom gradient/name */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">

                    <div className="font-semibold truncate">
                      {host.name}
                    </div>

                    <div className="text-xs text-gray-300 mt-1">
                      Level {host.level}
                    </div>

                  </div>
                </div>

                {/* Host information */}
                <div className="p-3">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-gray-400">
                      {host.language || "Unknown"}
                    </span>

                    <span className="text-sm">
                      ❤️ {host.favorite_count}
                    </span>

                  </div>

                  <div className="mt-3 text-sm text-gray-300 line-clamp-2">
                    {host.about_user || "Live now"}
                  </div>

                  {/* JOIN LIVE */}
                  <button
                    type="button"
                    className="w-full mt-4 bg-pink-600 hover:bg-pink-700 transition rounded-lg py-2 font-semibold"
                    onClick={() => handleJoinLive(host)}
                  >
                    Join Live
                  </button>

                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
