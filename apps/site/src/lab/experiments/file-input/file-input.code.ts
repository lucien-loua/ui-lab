import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const fileInputCode = (settings: Settings) => {
  const root = [
    "value={files}",
    'accept={[".pdf", "image/*"]}',
    "maxFiles={3}",
    "maxSize={5_000_000}",
    !settings.single && "multiple",
    settings.disabled && "disabled",
    settings.required && "required",
    'name="documents"',
    "onValueChange={(next) => setFiles(next)}",
  ].filter(Boolean);
  const wrapper = [
    'className="w-72"',
    settings.rtl && 'dir="rtl"',
    settings.disabled && "disabled",
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");
  const trigger = settings.confirm ? ' data-agent-confirm="Changes your documents"' : "";

  return `import { FileIcon } from "@phosphor-icons/react";
import { formatFileSize } from "@ui-sdk/react/file-input";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
} from "@/components/ui/file-input";

function Documents() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <Field ${wrapper}>
      <FieldLabel>Documents</FieldLabel>
      <FileInput
${indent(root.join("\n"), 8)}
      >
        <FileInputDropzone className="min-h-0">
          <p>PDF or images, up to 5 MB each</p>
          <FileInputTrigger${trigger}>${settings.single ? "Choose a file" : "Choose files"}</FileInputTrigger>
        </FileInputDropzone>
        <FileInputList aria-label="Chosen files">
          <FileInputItem>
            {({ file }) => (
              <>
                <FileIcon aria-hidden className="size-4 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  <bdi>{formatFileSize(file.size, "en-US")}</bdi>
                </span>
                <FileInputItemRemove />
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
    </Field>
  );
}

export { Documents };
`;
};

export { fileInputCode };
