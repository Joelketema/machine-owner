import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth/authService";
import { LoginPayload, OtpPayload } from "@/types";

export const useLoginMutation = () => {
  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
  });
};

export const useOtpMutation = () => {
  return useMutation({
    mutationFn: (payload: OtpPayload) =>
      authService.confirmOtp(payload.otp, payload.jwtToken),
  });
};
