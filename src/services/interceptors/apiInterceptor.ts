import { AxiosInstance, AxiosResponse } from "axios";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { TOKEN_KEY, USER_KEY, BASE_URL } from "@/const";

export const apiInterceptors = (
  apiClient: AxiosInstance,
  withCredentials: boolean
) => {
  apiClient.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem(TOKEN_KEY);
      const requestId = uuidv4();

      const isFormData =
        typeof FormData !== "undefined" && config.data instanceof FormData;

      // Ensure headers object exists
      config.headers = config.headers || {};

      // Only set application/json if Content-Type wasn't explicitly provided (e.g. application/x-www-form-urlencoded)
      if (!isFormData && !config.headers["Content-Type"]) {
        config.headers["Content-Type"] = "application/json";
      }

      config.headers["X-api-key"] = "1234567";
      config.headers["X-REQUEST-ID"] = requestId;
      config.headers["X-api-client-id"] = "2";
      config.headers["Accept-Language"] =
        localStorage.getItem("appLang") || "en";

      if (withCredentials && token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (err) => Promise.reject(err)
  );

  apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error) => {
      // 401 Unauthorized handling
      if (error.response?.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        const currentPath = window.location.pathname;
        const isAuthRoute =
          currentPath.includes("/login") ||
          currentPath.includes("/register") ||
          currentPath.includes("/verify-email");

        if (!isAuthRoute) {
          toast.error("Session expired. Please sign in again.");
          window.location.href = `${BASE_URL}/login`;
        }
      }

      // Detect network failure
      const isNetworkError =
        error.code === "ERR_NETWORK" ||
        error.code === "ECONNABORTED" ||
        error.code === "ERR_CONNECTION_TIMED_OUT" ||
        !error.response;

      if (isNetworkError && !window.navigator.onLine) {
        toast.error("Network disconnected. Please check your internet connection.");
      }

      return Promise.reject(error);
    }
  );
};
