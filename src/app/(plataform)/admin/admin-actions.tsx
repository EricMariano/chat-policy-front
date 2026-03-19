"use client";

import { useState } from "react";
import { CreateDocumentDialog } from "./create-document-dialog";
import { AdminActionsMenu } from "./admin-actions-menu";
import { UploadDocumentDialog } from "./upload-document-dialog";

type DialogType = "create" | "upload" | null;

export function AdminActions() {
  const [activeDialog, setActiveDialog] = useState<DialogType>(null);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
      <header className="space-y-2">
        <h1 className="text-xl font-semibold">Admin de documentos</h1>
        <p className="text-sm text-muted-foreground">
          Use o menu de ações para criar um documento por texto ou fazer upload de
          arquivo.
        </p>
      </header>

      <AdminActionsMenu onSelect={(type) => setActiveDialog(type)} />

      <CreateDocumentDialog
        open={activeDialog === "create"}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setActiveDialog(null);
        }}
      />

      <UploadDocumentDialog
        open={activeDialog === "upload"}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setActiveDialog(null);
        }}
      />
    </section>
  );
}
