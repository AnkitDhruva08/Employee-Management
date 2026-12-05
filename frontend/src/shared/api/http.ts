import { API_BASE_URL } from "@/config";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(status: number, data: unknown) {
    super(ApiError.messageFrom(data) || `Request failed (${status})`);
    this.status = status;
    this.data = data;
  }
  static messageFrom(data: unknown): string {
    if (!data) return "";
    if (typeof data === "string") return data.slice(0, 200);
    if (Array.isArray(data)) return String(data[0] ?? "");
    if (typeof data === "object") {
      const obj = data as Record<string, unknown>;
      if (typeof obj.detail === "string") return obj.detail;
      if (typeof obj.error === "string") return obj.error;
      const first = Object.entries(obj)[0];
      if (first) return `${first[0]}: ${Array.isArray(first[1]) ? first[1][0] : first[1]}`;
    }
    return "";
  }
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
export type Query = Record<string, string | number | boolean | null | undefined | (string | number)[]>;

const buildUrl = (path: string, query?: Query) => {
  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  Object.entries(query ?? {}).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0)) return;
    url.searchParams.set(k, Array.isArray(v) ? v.join(",") : String(v));
  });
  return url.toString();
};

/** Typed fetch wrapper: adds the JWT, JSON-encodes bodies, throws ApiError on failure. */
export async function http<T>(path: string, opts: { method?: Method; body?: unknown; query?: Query } = {}): Promise<T> {
  const token = localStorage.getItem("token");
  const isForm = typeof FormData !== "undefined" && opts.body instanceof FormData;
  const res = await fetch(buildUrl(path, opts.query), {
    method: opts.method ?? "GET",
    headers: {
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: opts.body === undefined ? undefined : isForm ? (opts.body as FormData) : JSON.stringify(opts.body),
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    window.location.assign("/login");
    throw new ApiError(401, "Session expired");
  }
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}
