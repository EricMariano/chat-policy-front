"use server";

import type { ICreateDocumentRequest, IDocument } from "@/src/interfaces/documents";
import { fetcher } from "@/src/utils/fetcher";

export async function createDocumentAction(
  body: ICreateDocumentRequest,
): Promise<IDocument> {
  return fetcher<IDocument, ICreateDocumentRequest>({
    path: "/documents",
    method: "POST",
    body,
  });
}

export async function uploadDocumentAction(formData: FormData): Promise<IDocument> {
  return fetcher<IDocument, FormData>({
    path: "/documents/upload",
    method: "POST",
    body: formData,
    isFormData: true,
  });
}
