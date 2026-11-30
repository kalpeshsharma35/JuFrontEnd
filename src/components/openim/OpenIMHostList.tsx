import React, {
  useEffect,
  useState,
} from "react";

import {
  getOnlineHosts,
  type Host,
} from "@/services/hosts/hostService";

interface OpenIMHostListProps {
  onSelectHost: (host: Host) => void;
}

const OpenIMHostList: React.FC<
  OpenIMHostListProps
> = ({
  onSelectHost,
}) => {
  const [hosts, setHosts] =
    useState<Host[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    loadHosts();
  }, []);

  async function loadHosts() {
    try {
      setLoading(true);
      setError(null);

      const data =
        await getOnlineHosts(13);

      console.log(
        "👥 Online hosts:",
        data,
      );

      setHosts(data);
    } catch (error) {
      console.error(
        "❌ Failed to load online hosts:",
        error,
      );

      setError(
        "Failed to load hosts",
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div>
        Loading hosts...
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p>{error}</p>

        <button onClick={loadHosts}>
          Retry
        </button>
      </div>
    );
  }

  if (!hosts.length) {
    return (
      <div>
        No online hosts found.
      </div>
    );
  }

  return (
    <div>
      {hosts.map((host) => (
        <button
          key={host.host_unique_id}
          type="button"
          onClick={() =>
            onSelectHost(host)
          }
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            width: "100%",
            padding: "12px",
            marginBottom: "8px",
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          {host.profile_photo && (
            <img
              src={host.profile_photo}
              alt={host.name}
              width={50}
              height={50}
              style={{
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          )}

          <div>
            <div>
              {host.name}
            </div>

            <div>
              OpenIM ID:{" "}
              {host.host_unique_id}
            </div>

            <div>
              {host.country_flag}{" "}
              {host.country_name}
            </div>

            <div>
              Call rate: {host.call_rate}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};

export default OpenIMHostList;
