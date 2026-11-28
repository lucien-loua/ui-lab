import { useEffect, useState } from "react";
import { CodeEditor } from "@/components/code-editor";
import { CopyButton } from "@/components/copy-button";
import { PaneToolbar } from "@/components/pane-toolbar";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

function Notes({ id }: { id: string }) {
  const key = `lab-notes:${id}`;
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      setNotes(localStorage.getItem(key) ?? "");
    } catch {
      // Storage can be blocked; notes then last until the next reload.
    }
  }, [key]);

  const save = (value: string) => {
    setNotes(value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // Same as above.
    }
  };

  return (
    <>
      <PaneToolbar title={`${id}.md`}>
        <CopyButton text={notes} label="Copy the findings" />
      </PaneToolbar>
      <Field className="min-h-0 flex-1 gap-0">
        <FieldLabel className="sr-only">Findings</FieldLabel>
        <CodeEditor
          lang="markdown"
          value={notes}
          placeholder="What works, what breaks, what the docs leave out…"
          onValueChange={save}
        />
        <FieldDescription className="shrink-0 border-t px-3 py-1.5 text-xs">
          Saved in this browser only.
        </FieldDescription>
      </Field>
    </>
  );
}

export { Notes };
