"use client";

import { useState, useTransition } from "react";
import { Button } from "@/src/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import type { ICreateDocumentRequest, IDocument } from "@/src/interfaces/documents";
import { createDocumentAction } from "./actions";
import { getApiErrorMessage } from "./get-api-error-message";

export function CreateDocumentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<IDocument | null>(null);

  const [form, setForm] = useState<ICreateDocumentRequest>({
    title: "",
    sourceLink: "",
    text: "",
    fileName: undefined,
    createdById: undefined,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center justify-between gap-4">
          <DialogTitle>Criar documento</DialogTitle>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Fechar
          </Button>
        </DialogHeader>

        <form
          className="mt-4 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError(null);
            setSuccess(null);

            const payload: ICreateDocumentRequest = {
              title: form.title.trim(),
              sourceLink: form.sourceLink.trim(),
              text: form.text,
              ...(form.fileName?.trim() ? { fileName: form.fileName.trim() } : {}),
              ...(form.createdById?.trim()
                ? { createdById: form.createdById.trim() }
                : {}),
            };

            startTransition(() => {
              void (async () => {
                try {
                  const created = await createDocumentAction(payload);
                  setSuccess(created);
                } catch (err) {
                  setError(getApiErrorMessage(err));
                }
              })();
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="doc-title">Título</Label>
            <Input
              id="doc-title"
              required
              name="title"
              value={form.title}
              onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-source-link">Source link</Label>
            <Input
              id="doc-source-link"
              required
              type="url"
              name="sourceLink"
              value={form.sourceLink}
              onChange={(e) =>
                setForm((s) => ({ ...s, sourceLink: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-text">Texto</Label>
            <Textarea
              id="doc-text"
              required
              name="text"
              rows={7}
              value={form.text}
              onChange={(e) => setForm((s) => ({ ...s, text: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-file-name">Nome do arquivo (opcional)</Label>
            <Input
              id="doc-file-name"
              name="fileName"
              value={form.fileName ?? ""}
              onChange={(e) =>
                setForm((s) => ({ ...s, fileName: e.target.value || undefined }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-created-by-id">CreatedById (opcional)</Label>
            <Input
              id="doc-created-by-id"
              name="createdById"
              value={form.createdById ?? ""}
              onChange={(e) =>
                setForm((s) => ({
                  ...s,
                  createdById: e.target.value || undefined,
                }))
              }
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {success ? (
            <p className="text-sm text-emerald-600 dark:text-emerald-400">
              Documento criado: {success.title}
            </p>
          ) : null}

          <Button type="submit" disabled={isPending}>
            {isPending ? "Criando..." : "Criar documento"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

