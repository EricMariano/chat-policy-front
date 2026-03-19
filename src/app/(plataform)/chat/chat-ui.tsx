"use client";

import { useMemo, useState, useTransition } from "react";
import { Button } from "@/src/components/ui/button";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import type { IChatRequest } from "@/src/interfaces/chat";
import { postChat } from "./actions";
import { ApiError } from "@/src/utils/fetcher";

function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (Array.isArray(error.raw?.message)) return error.raw.message.join(", ");
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Erro inesperado ao processar a requisição.";
}

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { documentTitle: string; sourceLink: string }[];
  error?: string;
};

export function ChatUI() {
  const [conversationId] = useState<string | undefined>(() => {
    // conversationId é opcional na API; geramos um por sessão de página.
    try {
      return crypto.randomUUID();
    } catch {
      return undefined;
    }
  });

  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [isPending, startTransition] = useTransition();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return draft.trim().length > 0 && !isPending;
  }, [draft, isPending]);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <header className="space-y-2">
        <h1 className="text-xl font-semibold">Chat (RAG)</h1>
        <p className="text-sm text-muted-foreground">
          Envie uma pergunta para buscar respostas nas políticas indexadas.
        </p>
      </header>

      {globalError ? (
        <p className="text-sm text-destructive">{globalError}</p>
      ) : null}

      <div className="flex min-h-[50vh] flex-1 flex-col gap-3 rounded-lg border bg-card/40 p-4">
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.length === 0 ? (
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>Comece perguntando algo sobre as políticas.</p>
              <p>Ex.: “Qual é a política de férias?”</p>
            </div>
          ) : null}

          {messages.map((message) => (
            <div
              key={message.id}
              className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={[
                  "max-w-[85%] space-y-2 rounded-lg border px-3 py-2 text-sm",
                  message.role === "user"
                    ? "border-border bg-primary/10"
                    : "border-border bg-background",
                ].join(" ")}
              >
                <div className="whitespace-pre-wrap break-words">
                  {message.error ? (
                    <span className="text-destructive">{message.error}</span>
                  ) : (
                    message.content || (message.role === "assistant" ? "..." : null)
                  )}
                </div>

                {message.role === "assistant" && !message.error ? (
                  <>
                    {message.sources && message.sources.length > 0 ? (
                      <div className="space-y-1 pt-1">
                        <div className="text-xs font-medium text-muted-foreground">
                          Fontes
                        </div>
                        <ul className="space-y-1 text-xs">
                          {message.sources.map((source) => (
                            <li key={source.sourceLink}>
                              <a
                                href={source.sourceLink}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary underline-offset-4 hover:underline"
                              >
                                {source.documentTitle}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            setGlobalError(null);

            const trimmed = draft.trim();
            if (!trimmed) {
              setGlobalError("A pergunta não pode estar vazia.");
              return;
            }

            const userId = crypto.randomUUID();
            const assistantId = crypto.randomUUID();

            const userMessage: ChatMessage = {
              id: userId,
              role: "user",
              content: trimmed,
            };

            const assistantMessage: ChatMessage = {
              id: assistantId,
              role: "assistant",
              content: "",
              sources: [],
            };

            setMessages((prev) => [...prev, userMessage, assistantMessage]);
            setDraft("");

            const payload: IChatRequest = {
              question: trimmed,
              ...(conversationId ? { conversationId } : {}),
            };

            startTransition(() => {
              void (async () => {
                try {
                  const res = await postChat(payload);
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? {
                            ...m,
                            content: res.answer,
                            sources: res.sources,
                          }
                        : m,
                    ),
                  );
                } catch (err) {
                  const message = getApiErrorMessage(err);
                  setMessages((prev) =>
                    prev.map((m) =>
                      m.id === assistantId
                        ? { ...m, error: message, content: "" }
                        : m,
                    ),
                  );
                }
              })();
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="question">Pergunta</Label>
            <Textarea
              id="question"
              required
              rows={3}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ex.: Qual é a política de férias?"
              disabled={isPending}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={!canSubmit} className="flex-1">
              {isPending ? "Pensando..." : "Perguntar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isPending || messages.length === 0}
              onClick={() => setMessages([])}
            >
              Limpar
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}

