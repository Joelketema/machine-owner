export type ApiMethods = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export interface ApiClient<T = any> {
  method: ApiMethods;
  url: string;
  data?: T;
  headers?: Record<string, string>;
  responseType?: "arraybuffer" | "json" | "blob" | "text";
}
