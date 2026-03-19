import type { IError } from "@/src/interfaces/error";
import { ApiError } from "@/src/utils/fetcher";

function isStringMessageArray(
  data: IError | undefined,
): data is IError & { message: string[] } {
  if (!data) return false;
  return Array.isArray(data.message);
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (isStringMessageArray(error.raw)) {
      return error.raw.message.join(", ");
    }
    if (typeof error.raw?.message === "string") return error.raw.message;
    return error.message;
  }

  if (error instanceof Error) return error.message;

  return "Erro inesperado ao processar a requisição.";
}

