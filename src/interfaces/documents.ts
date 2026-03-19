export interface IDocument {
  id: string;
  title: string;
  sourceLink: string;
  fileName: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  createdById: string | null;
}

export interface ICreateDocumentRequest {
  title: string;
  sourceLink: string;
  text: string;
  fileName?: string;
  createdById?: string;
}

export interface IUploadDocumentFields {
  title: string;
  sourceLink: string;
  createdById?: string;
}

