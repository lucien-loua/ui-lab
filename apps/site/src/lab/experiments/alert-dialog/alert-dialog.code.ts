import type { Settings } from "@/lab/types";

const alertDialogCode = (settings: Settings) => {
  const root = [
    "open={open}",
    settings.locked && "dismissible={false}",
    'pendingAnnouncement="Deleting project"',
    "onOpenChange={(next, details) => {",
    ...(settings.cancel ? ['  if (details.source === "agent") return details.cancel();'] : []),
    '  if (!next && details.returnValue === "confirm") setDeleted(true);',
    "  setOpen(next);",
    "}}",
  ].filter(Boolean);
  const close = [
    ...(settings.slow
      ? [
          "render={(props, state) => (",
          '  <Button variant="destructive" {...props}>',
          '    {state.pending ? "Deleting…" : "Delete forever"}',
          "  </Button>",
          ")}",
        ]
      : ['render={<Button variant="destructive" />}']),
    'value="confirm"',
    settings.confirm && 'data-agent-confirm="Deletes the project"',
    settings.slow && "action={() => wait(1200)}",
  ].filter(Boolean);
  const wrapper = ['className="flex w-72 flex-col gap-6"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
${settings.slow ? "\nconst wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));\n" : ""}
function DeleteProject() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <div ${wrapper}>
      <Field>
        <FieldLabel>Project status</FieldLabel>
        <Input readOnly value={deleted ? "Deleted" : "Active"} />
      </Field>
      <div className="flex gap-2">
        <AlertDialog
${root.map((line) => `          ${line}`).join("\n")}
        >
          <AlertDialogTrigger${settings.disabled ? " disabled" : ""} className="bg-destructive/10 text-destructive hover:bg-destructive/20">
            Delete project
          </AlertDialogTrigger>
          <AlertDialogBackdrop />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete project</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes the project and its files for everyone on your team.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="outline" />}>Cancel</AlertDialogClose>
              <AlertDialogClose
${close.map((line) => `                ${line}`).join("\n")}
              ${settings.slow ? "/>" : ">\n                Delete forever\n              </AlertDialogClose>"}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button variant="outline" disabled={!deleted} onClick={() => setDeleted(false)}>
          Restore project
        </Button>
      </div>
    </div>
  );
}

export { DeleteProject };
`;
};

export { alertDialogCode };
