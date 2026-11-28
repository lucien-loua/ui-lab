import { useEffect, useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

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

  return (
    <Field>
      <FieldLabel>Findings</FieldLabel>
      <Textarea
        value={notes}
        placeholder="What works, what breaks, what the docs leave out…"
        onValueChange={(value) => {
          setNotes(value);
          try {
            localStorage.setItem(key, value);
          } catch {
            // Same as above.
          }
        }}
      />
      <FieldDescription>Saved in this browser only.</FieldDescription>
    </Field>
  );
}

export { Notes };
