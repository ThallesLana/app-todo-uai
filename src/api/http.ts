export type ApiError = {
  status: number
  message: string
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown
  retryOnUnauthorized?: boolean
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:2444"

async function tryParseJson(response: Response): Promise<unknown | undefined> {
  const contentType = response.headers.get("content-type")
  if (!contentType?.includes("application/json")) return undefined
  try {
    return await response.json()
  } catch {
    return undefined
  }
}

async function refreshSession(): Promise<boolean> {
  const response = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })

  return response.ok
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function getErrorMessageFromBody(data: unknown): string | undefined {
  if (!isRecord(data)) return undefined
  const message = data["message"]
  return typeof message === "string" ? message : undefined
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { body, headers, retryOnUnauthorized = true, ...init } = options

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(headers ?? {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "include",
  })

  if (response.status === 401 && retryOnUnauthorized) {
    const refreshed = await refreshSession()
    if (refreshed) {
      return apiFetch<T>(path, { ...options, retryOnUnauthorized: false })
    }
  }

  if (!response.ok) {
    const data = await tryParseJson(response)
    const message = getErrorMessageFromBody(data) ?? response.statusText

    throw {
      status: response.status,
      message,
    } satisfies ApiError
  }

  const data = await tryParseJson(response)
  return data as T
}

export function getApiUrl(): string {
  return API_URL
}
