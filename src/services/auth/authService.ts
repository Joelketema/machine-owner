import { apiClient } from "../api/apiClient";
import { LoginPayload, OtpPayload } from "@/types";

export const authService = {
  // 1. Login Step 1: POST public/accounts/login/login1 (application/json)
  login: async (payload: LoginPayload) => {
    const response = await apiClient<LoginPayload, any>({
      method: "POST",
      url: "public/accounts/login/login1",
      data: payload,
    });
    return response.data;
  },

  // 2. Login Step 2: POST public/accounts/login/otp (application/json)
  confirmOtp: async (otp: string, jwtToken: string) => {
    const response = await apiClient<OtpPayload, any>({
      method: "POST",
      url: "public/accounts/login/otp",
      data: {
        jwtToken,
        otp,
      },
    });
    return response.data;
  },
};
