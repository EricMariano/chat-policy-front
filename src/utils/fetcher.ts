import type { IError } from "../interfaces/error";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface FetcherOptions<TBody> {
  path: string;
  method?: HttpMethod;
  body?: TBody;
  headers?: HeadersInit;
  isFormData?: boolean;
}

export class ApiError extends Error {
  statusCode: number | undefined;
  error: string | undefined;
  raw: IError | undefined;

  constructor(message: string, data?: IError) {
    super(typeof data?.message === "string" ? data.message : message);
    this.name = "ApiError";
    if (data) {
      this.statusCode = data.statusCode;
      this.error = data.error;
      this.raw = data;
    }
  }
}

export async function fetcher<TResponse, TBody = unknown>(
  options: FetcherOptions<TBody>,
): Promise<TResponse> {
  const { path, method = "GET", body, headers, isFormData } = options;

  const url = `${API_BASE_URL}${path}`;

  const init: RequestInit = {
    method,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
  };

  if (body !== undefined) {
    if (isFormData && body instanceof FormData) {
      init.body = body;
    } else {
      init.body = JSON.stringify(body);
    }
  }

  const res = await fetch(url, init);

  const contentType = res.headers.get("content-type")?.toLowerCase() ?? "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    if (isJson) {
      try {
        const errorJson = (await res.json()) as IError;
        throw new ApiError("API error", errorJson);
      } catch {
        // fall through to text handling
      }
    }

    const text = await res.text().catch(() => "");
    throw new ApiError(
      text || `Request failed with status ${res.status}`,
    );
  }

  if (!isJson) {
    const text = await res.text();
    return text as unknown as TResponse;
  }

  const data = (await res.json()) as TResponse;
  return data;
}
