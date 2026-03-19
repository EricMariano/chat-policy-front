"use server";

import type { IDocument } from "@/src/interfaces/documents";
import { fetcher } from "@/src/utils/fetcher";

export async function uploadDocumentAction(formData: FormData): Promise<IDocument> {
  return fetcher<IDocument, FormData>({
    path: "/documents/upload",
    method: "POST",
    body: formData,
    isFormData: true,
  });
}
