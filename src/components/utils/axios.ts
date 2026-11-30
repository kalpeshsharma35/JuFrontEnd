import axios, {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { triggerAlert } from "@/hooks/useAlert";
import { navigateTo } from "./NavigationService";

let isRefreshing = false;
let failedQueue: {
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}[] = [];

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,

  headers: {
    "Content-Type": "application/json",
    "x-app-hashkey": "4L8gpd0LRxOjH+EnBwf3I7fsKjE=",
    "x-client-type": "web",
  },

  // IMPORTANT:
  // Allows browser to send/store cookies for API requests.
  withCredentials: true,
});

/**
 * ================================
 * REQUEST INTERCEPTOR
 * ================================
 */
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log("========== AXIOS REQUEST ==========");

    console.log("URL:", `${config.baseURL}${config.url}`);
    console.log("Method:", config.method);
    console.log("withCredentials:", config.withCredentials);
    console.log("headers:", config.headers);

    console.log("===================================");

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * ================================
 * PROCESS FAILED REQUEST QUEUE
 * ================================
 */
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

/**
 * ================================
 * RESPONSE INTERCEPTOR
 * ================================
 */
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log("========== AXIOS RESPONSE ==========");
    console.log("URL:", response.config.url);
    console.log("Status:", response.status);
    console.log("====================================");

    return response;
  },

  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    /**
     * No response from server
     */
    if (!error.response) {
      console.error("❌ Network error:", error.message);

      if (!originalRequest) {
        return Promise.reject(error);
      }

      originalRequest._retryCount =
        originalRequest._retryCount || 0;

      if (originalRequest._retryCount < 3) {
        originalRequest._retryCount++;

        return new Promise((resolve) => {
          setTimeout(
            () => {
              resolve(axiosInstance(originalRequest));
            },
            2000 * originalRequest._retryCount
          );
        });
      }

      navigateTo("/offline");

      return Promise.reject(error);
    }

    const status = error.response.status;
    const url = originalRequest?.url || "";

    console.error("========== AXIOS ERROR ==========");
    console.error("URL:", url);
    console.error("Status:", status);
    console.error("Response:", error.response.data);
    console.error("=================================");

    /**
     * ==========================================
     * DO NOT REFRESH THESE ENDPOINTS
     * ==========================================
     *
     * Otherwise:
     *
     * /users/refresh-token
     *       ↓
     * 401
     *       ↓
     * interceptor
     *       ↓
     * /users/refresh-token
     *       ↓
     * 401
     *       ↓
     * ...
     */
    const isRefreshRequest =
      url.includes("/users/refresh-token");

    const isLogoutRequest =
      url.includes("/auth/logout") ||
      url.includes("/users/logout");

    /**
     * ==========================================
     * HANDLE 401
     * ==========================================
     */
    if (
      status === 401 &&
      !originalRequest?._retry &&
      !isRefreshRequest &&
      !isLogoutRequest
    ) {
      /**
       * Another request is already refreshing.
       *
       * Put this request into queue.
       */
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve,
            reject,
          });
        }).then(() => {
          return axiosInstance(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        console.log("🔄 Refreshing authentication token...");

        /**
         * IMPORTANT:
         * withCredentials must be true here because
         * refresh token is stored in HttpOnly cookie.
         */
        await axiosInstance.post(
          "/users/refresh-token",
          {},
          {
            withCredentials: true,
          }
        );

        console.log("✅ Token refresh successful");

        /**
         * Release queued requests
         */
        processQueue(null);

        /**
         * Retry original request.
         *
         * Browser should automatically attach
         * the refreshed HttpOnly cookie.
         */
        return axiosInstance(originalRequest);
      } catch (refreshError: any) {
        console.error(
          "❌ Refresh token failed:",
          refreshError?.response?.data || refreshError
        );

        processQueue(refreshError, null);

        /**
         * Clear local user
         */
        localStorage.removeItem("user");

        triggerAlert(
          "Session expired. Please log in again.",
          "warning"
        );

        /**
         * Use the SAME logout endpoint as AuthContext.
         */
        try {
          await axiosInstance.post(
            "/auth/logout",
            {},
            {
              withCredentials: true,
            }
          );
        } catch (logoutError) {
          console.warn(
            "Logout API failed:",
            logoutError
          );
        }

        // navigateTo("/login");

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * ================================
 * LOGOUT HELPER
 * ================================
 */
export async function logoutAndRedirect() {
  try {
    await axiosInstance.post(
      "/auth/logout",
      {},
      {
        withCredentials: true,
      }
    );
  } catch (error) {
    console.error("Logout API error:", error);
  } finally {
    localStorage.removeItem("user");
    navigateTo("/");
  }
}

export default axiosInstance;