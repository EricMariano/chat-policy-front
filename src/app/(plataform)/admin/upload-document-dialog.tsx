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
import type { IUploadDocumentFields } from "@/src/interfaces/documents";
import { uploadDocumentAction } from "./actions";
import { getApiErrorMessage } from "./get-api-error-message";
import type { IDocument } from "@/src/interfaces/documents";

const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES = new Set(["application/pdf", "text/plain"]);

export function UploadDocumentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [isPending, startTransition] = useTransition();

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<IDocument | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<IUploadDocumentFields>({
    title: "",
    sourceLink: "",
    createdById: undefined,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-center justify-between gap-4">
          <DialogTitle>Upload de documento</DialogTitle>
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

            if (!file) {
              setError("Selecione um arquivo PDF ou TXT.");
              return;
            }

            if (!ALLOWED_UPLOAD_TYPES.has(file.type)) {
              setError("Tipo de arquivo inválido. Envie somente PDF ou TXT.");
              return;
            }

            if (file.size > MAX_UPLOAD_SIZE_BYTES) {
              setError("Arquivo excede o limite de 10 MB.");
              return;
            }

            const payloadFields: IUploadDocumentFields = {
              title: fields.title.trim(),
              sourceLink: fields.sourceLink.trim(),
              ...(fields.createdById?.trim()
                ? { createdById: fields.createdById.trim() }
                : {}),
            };

            startTransition(() => {
              void (async () => {
                try {
                  const formData = new FormData();
                  formData.append("file", file);
                  formData.append("title", payloadFields.title);
                  formData.append("sourceLink", payloadFields.sourceLink);
                  if (payloadFields.createdById) {
                    formData.append("createdById", payloadFields.createdById);
                  }

                  const uploaded = await uploadDocumentAction(formData);
                  setSuccess(uploaded);
                  setFile(null);
                } catch (err) {
                  setError(getApiErrorMessage(err));
                }
              })();
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="doc-file">Arquivo</Label>
            <Input
              id="doc-file"
              required
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-upload-title">Título</Label>
            <Input
              id="doc-upload-title"
              required
              name="title"
              value={fields.title}
              onChange={(e) =>
                setFields((s) => ({ ...s, title: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-upload-source-link">Source link</Label>
            <Input
              id="doc-upload-source-link"
              required
              type="url"
              name="sourceLink"
              value={fields.sourceLink}
              onChange={(e) =>
                setFields((s) => ({ ...s, sourceLink: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="doc-upload-created-by-id">CreatedById (opcional)</Label>
            <Input
              id="doc-upload-created-by-id"
              name="createdById"
              value={fields.createdById ?? ""}
              onChange={(e) =>
                setFields((s) => ({
                  ...s,
                  createdById: e.target.value || undefined,
                }))
              }
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          {success ? (
            <p className="text-sm text-emerald-600 dark:text-emerald-400">
              Upload concluído: {success.title}
            </p>
          ) : null}

          <Button type="submit" disabled={isPending}>
            {isPending ? "Enviando..." : "Fazer upload"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

