import { FileIcon } from "@phosphor-icons/react";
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
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const draft = () => [
  new File(["Signed contract"], "contract.pdf", { type: "application/pdf" }),
  new File(["Site photo"], "photo.png", { type: "image/png" }),
];

const names = (files: readonly File[]) => files.map((file) => file.name).join(", ");

const Documents = ({ settings, confirm, onChange }: BenchProps) => {
  const [files, setFiles] = useState(() => (settings.single ? draft().slice(0, 1) : draft()));
  const [refused, setRefused] = useState("");
  return (
    <Field className="w-72 in-data-sized:w-full" disabled={settings.disabled}>
      <FieldLabel>Documents</FieldLabel>
      <FileInput
        value={files}
        accept={[".pdf", "image/*"]}
        maxFiles={3}
        maxSize={5_000_000}
        multiple={!settings.single}
        disabled={settings.disabled}
        required={settings.required}
        name="documents"
        onValueChange={(next, details) => {
          if (onChange(details)) {
            setFiles(next);
            setRefused("");
          }
        }}
        onReject={(rejected) => {
          setRefused(rejected.map(({ file }) => file.name).join(", "));
        }}
      >
        <FileInputDropzone className="min-h-0">
          <p>PDF or images, up to 5 MB each</p>
          <FileInputTrigger data-agent-confirm={confirm}>
            {settings.single ? "Choose a file" : "Choose files"}
          </FileInputTrigger>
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
      <Result label="Holds" value={files.length === 0 ? "No file" : names(files)} />
      <Result label="Refused" value={refused === "" ? "Nothing" : refused} />
    </Field>
  );
};

const FileInputBench = (props: BenchProps) => (
  <Documents key={props.settings.single ? "single" : "multiple"} {...props} />
);

export { draft, FileInputBench };
