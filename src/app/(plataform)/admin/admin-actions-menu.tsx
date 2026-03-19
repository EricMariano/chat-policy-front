"use client";

import { Button } from "@/src/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";

type DialogType = "create" | "upload";

export function AdminActionsMenu({
  onSelect,
}: {
  onSelect: (type: DialogType) => void;
}) {
  return (
    <div className="relative w-fit">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline">
            Ações
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => onSelect("create")}>
            Criar documento
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onSelect("upload")}>
            Upload de documento
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

