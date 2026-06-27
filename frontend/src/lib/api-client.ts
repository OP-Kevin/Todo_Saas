import { getToken, clearAuth } from "./auth-storage";

function normalizeUrl(url: string) {
  return url.replace(/\/+$|\s+$/g, "");
}

function getBaseUrl() {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (envUrl) {
    const normalized = normalizeUrl(envUrl);
    if (typeof window !== "undefined") {
      console.debug("API_BASE_URL (env)", normalized);
    }
    return normalized;
  }

  if (typeof window !== "undefined") {
    const origin = window.location.origin;
    const localhostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
    const fallbackUrl = localhostPattern.test(origin)
      ? `${window.location.protocol}//${window.location.hostname}:5000/api`
      : `${origin}/api`;
    console.debug("API_BASE_URL (auto)", fallbackUrl);
    return fallbackUrl;
  }

  throw new Error("NEXT_PUBLIC_API_URL is not configured for server-side execution.");
}

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getApiErrorMessage(error: any): string {
  if (error instanceof ApiError) {
    if (error.data && typeof error.data === "object") {
      return error.data.message || error.data.massage || error.data.error || error.message;
    }
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return "An unexpected error occurred. Please try again.";
}

export async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;

  const headers = new Headers(options.headers);

  // Automatically inject JSON content type if body is present and not FormData
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Prefer JSON responses in the client.
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  // Automatically inject Bearer Authorization token if it exists in localStorage
  if (typeof window !== "undefined") {
    const token = getToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // Add a timeout to avoid very long pending requests
  const controller = new AbortController();
  const timeoutMs = 60000; // 60s timeout
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
      console.debug("API request", {
        url,
        method: options.method,
        headers: Array.from(headers.entries()),
      });
    }

    response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      mode: "cors",
      credentials: "omit",
    });
  } catch (err: any) {
    clearTimeout(timeoutId);
    if (err?.name === "AbortError") {
      throw new ApiError(
        `Request timed out while contacting ${url}. Please try again.`,
        0,
      );
    }
    console.error("Fetch error", err, { url });
    // Common browser network error when server is unreachable or CORS blocks the request
    if (err instanceof TypeError && err.message && err.message.includes("Failed to fetch")) {
      // Detect mixed-content: page served over HTTPS calling HTTP backend
      if (typeof window !== "undefined") {
        const pageProto = window.location.protocol; // 'http:' or 'https:'
        try {
          const calledProto = new URL(url).protocol;
          if (pageProto === "https:" && calledProto === "http:") {
            throw new ApiError(
              `Blocked request: page is served over HTTPS but API URL is HTTP (${url}). This is blocked by the browser (mixed content). Use HTTPS for the API or run the frontend over HTTP.`,
              0
            );
          }
        } catch (e) {
          // ignore URL parse errors and continue to generic message
        }
      }

      throw new ApiError(
        `Network error: could not reach server at ${url}. Ensure the backend is running and CORS is configured.`,
        0
      );
    }
    throw new ApiError(err.message || "Network error occurred", 0);
  } finally {
    clearTimeout(timeoutId);
  }

  let responseData: any = null;
  const contentType = response.headers.get("Content-Type");
  if (contentType && contentType.includes("application/json")) {
    try {
      responseData = await response.json();
    } catch {
      // Ignore JSON parse errors for empty responses
    }
  } else {
    try {
      responseData = await response.text();
    } catch {
      // Ignore text read errors
    }
  }

  if (!response.ok) {
    // If unauthorized, clear token and redirect to login (except for login/register endpoints)
    if (response.status === 401 && !path.includes("/login") && !path.includes("/register")) {
      if (typeof window !== "undefined") {
        clearAuth();
        // Redirect to login page
        window.location.href = "/auth/login";
      }
    }
    
    const errMsg = (responseData && typeof responseData === "object")
      ? (responseData.message || responseData.massage || responseData.error || `HTTP error! status: ${response.status}`)
      : (typeof responseData === "string" && responseData ? responseData : `HTTP error! status: ${response.status}`);
      
    throw new ApiError(errMsg, response.status, responseData);
  }

  return responseData as T;
}

export const api =  {
  get: <T = any>(path: string, options?: Omit<RequestInit, "method">) =>
    request<T>(path, { ...options, method: "GET" }),
    
  post: <T = any>(path: string, body?: any, options?: Omit<RequestInit, "method" | "body">) =>
    request<T>(path, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),
    
  put: <T = any>(path: string, body?: any, options?: Omit<RequestInit, "method" | "body">) =>
    request<T>(path, {
      ...options,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    }),
    
  patch: <T = any>(path: string, body?: any, options?: Omit<RequestInit, "method" | "body">) =>
    request<T>(path, {
      ...options,
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),
    
  delete: <T = any>(path: string, options?: Omit<RequestInit, "method">) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
