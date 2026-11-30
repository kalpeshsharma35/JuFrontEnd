import axiosInstance from "@/components/utils/axios";

export interface Host {
  host_unique_id: string;
  name: string;
  profile_photo: string | null;
  country_name: string | null;
  whatsup_status: string | null;
  call_rate: number;
  age: number | null;
  country_flag: string | null;
  group_id: string | null;
  popularity_score: string;
  total_coins: number;
  total_call_minutes: number;
  unique_callers: number;
  active_days: number;
  total_likes: number;
  total_comments: number;
  total_earning: string;
  total_recharge: string;
  follower_count: number;
  following_count: number;
  xp_rich: number;
  xp_charm: number;
  rich_level: number;
  charm_level: number;
  source_table: string;
}

export interface HostExploreResponse {
  status: boolean;
  message: string;
  data: {
    popular: Host[];
    discover: Host[];
  };
}

export async function getOnlineHosts(
  limit = 13,
): Promise<Host[]> {
  const response =
    await axiosInstance.get<HostExploreResponse>(
      "/host-popularity/explore",
      {
        params: {
          limit,
          online: true,
        },
      },
    );

  console.log(
    "👥 Host explore response:",
    response.data,
  );

  const popular =
    response.data?.data?.popular ?? [];

  const discover =
    response.data?.data?.discover ?? [];

  // Remove duplicate hosts.
  const hosts = [
    ...popular,
    ...discover,
  ].filter(
    (host, index, array) =>
      array.findIndex(
        (item) =>
          item.host_unique_id ===
          host.host_unique_id,
      ) === index,
  );

  return hosts;
}
