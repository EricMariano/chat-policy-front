"use server";

import { fetcher } from "../../../utils/fetcher";
import type { IChatRequest, IChatResponse } from "../../../interfaces/chat";

export async function postChat(
  body: IChatRequest,
): Promise<IChatResponse> {
  return fetcher<IChatResponse, IChatRequest>({
    path: "/chat",
    method: "POST",
    body,
  });
}
