import {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const LATENCY_MS = { min: 120, max: 350 };
const delay = () =>
  new Promise((r) =>
    setTimeout(
      r,
      LATENCY_MS.min + Math.random() * (LATENCY_MS.max - LATENCY_MS.min)
    )
  );

function toPath(config: InternalAxiosRequestConfig) {
  let url = config.url ?? "";
  const base = config.baseURL ?? "";
  if (base && url.startsWith(base)) url = url.slice(base.length);
  url = url.replace(/^https?:\/\/[^/]+/, "");
  const [path, query = ""] = url.split("?");
  const params: Record<string, string> = {};
  new URLSearchParams(query).forEach((v, k) => (params[k] = v));
  for (const [k, v] of Object.entries(config.params ?? {})) {
    if (v !== undefined && v !== null) params[k] = String(v);
  }
  return { path: path.replace(/^\/+/, "").replace(/\/+$/, ""), params };
}

function parseBody(data: unknown) {
  if (typeof data !== "string") return data ?? null;
  try {
    return JSON.parse(data);
  } catch {
    return data;
  }
}

export function installMockApi(client: AxiosInstance) {
  if (!USE_MOCK) return;

  client.defaults.adapter = async (config) => {
    const { handle, accountForToken, MockError } = await import("./handlers");
    await delay();

    const { path, params } = toPath(config);
    const auth = String(
      config.headers?.Authorization ?? config.headers?.authorization ?? ""
    );
    const account = accountForToken(auth.replace(/^Bearer\s+/i, "") || null);
    const method = (config.method ?? "get").toUpperCase();

    const respond = (status: number, data: unknown): AxiosResponse => ({
      data:
        config.responseType === "text" && typeof data !== "string"
          ? JSON.stringify(data)
          : data,
      status,
      statusText: String(status),
      headers: new AxiosHeaders({ "content-type": "application/json" }),
      config,
      request: { mock: true, path },
    });

    try {
      const data = handle({
        method,
        path,
        params,
        body: parseBody(config.data),
        account,
      });
      return respond(200, data);
    } catch (e: any) {
      const status = e instanceof MockError ? e.status : 500;
      const data =
        e instanceof MockError
          ? e.data
          : { message: e instanceof Error ? e.message : "Mock error" };
      const response = respond(status, data);
      throw new AxiosError(
        typeof data === "string" ? data : data?.message ?? `Status ${status}`,
        status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
        config,
        response.request,
        response
      );
    }
  };
}
