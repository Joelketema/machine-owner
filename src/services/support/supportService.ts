import { apiClient } from "@/services/api/apiClient";

export interface SendSupportMessagePayload {
  subject: string;
  message: string;
}

export const supportService = {
  // POST /support/message/send (application/x-www-form-urlencoded)
  sendMessage: async (payload: SendSupportMessagePayload): Promise<any> => {
    const body = new URLSearchParams();
    body.append("subject", payload.subject.trim());
    body.append("message", payload.message.trim());

    const response = await apiClient<string, any>(
      {
        method: "POST",
        url: "support/message/send",
        data: body.toString(),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      },
      true
    );
    return response.data;
  },
};
