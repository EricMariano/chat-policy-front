export interface IChatRequest {
  question: string;
  conversationId?: string;
}
export interface IChatSource {
  documentTitle: string;
  sourceLink: string;
}
export interface IChatResponse {
  answer: string;
  sources: IChatSource[];
}