export class ApiError extends Error {
  constructor(
    message: string,
    public fields: Record<string, string[] | undefined> = {},
    public code?: string,
  ) {
    super(message);
  }
}

/** Announced when an action is refused by the user's plan, so one place can offer an upgrade. */
export const PLAN_LIMIT_EVENT = "linkpocket:plan-limit";

export const toApiError = (err: unknown) =>
  err instanceof ApiError ? err : new ApiError("Something went wrong. Try again.");

/** Calls the Express API from the browser. */
export async function api<T = void>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
): Promise<T> {
  // The browser sets the content type of a file upload itself.
  const isForm = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body && !isForm ? { "Content-Type": "application/json" } : undefined,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection.");
  }

  // Outside the auth forms, 401 means the session has ended.
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const here = window.location.pathname + window.location.search;
    window.location.assign(`/login?next=${encodeURIComponent(here)}`);
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Only for actions: a refused search should not open a dialog while the user is typing.
    if (data?.code === "plan_limit" && method !== "GET") {
      window.dispatchEvent(new CustomEvent(PLAN_LIMIT_EVENT, { detail: data.error }));
    }
    throw new ApiError(data?.error ?? "Something went wrong. Try again.", data?.fields, data?.code);
  }
  return data as T;
}

export const apiPost = (path: string, body?: unknown) => api("POST", path, body);
