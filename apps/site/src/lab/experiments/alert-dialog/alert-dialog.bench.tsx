import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { labControls } from "@/lab/lib/stays-usable";
import { Result } from "@/lab/experiments/result";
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
import { Button } from "@/components/ui/button";
import { wait } from "@/lab/lib/wait";

const AlertDialogBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <div className="flex w-72 flex-col gap-6">
      <Result label="Project status" value={deleted ? "Deleted" : "Active"} />
      <div className="flex gap-2">
        <AlertDialog
          open={open}
          dismissible={!settings.locked}
          persistentElements={labControls}
          pendingAnnouncement="Deleting project"
          onOpenChange={(next, details) => {
            if (!onChange(details)) {
              return;
            }
            if (!next && details.returnValue === "confirm") {
              setDeleted(true);
            }
            setOpen(next);
          }}
        >
          <AlertDialogTrigger
            disabled={settings.disabled}
            className="bg-destructive/10 text-destructive hover:bg-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30"
          >
            Delete project
          </AlertDialogTrigger>
          <AlertDialogBackdrop className="absolute z-10" />
          <AlertDialogContent inline className="absolute z-10">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete project</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes the project and its files for everyone on your team.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="outline" />}>Cancel</AlertDialogClose>
              <AlertDialogClose
                render={(props, state) => (
                  <Button variant="destructive" {...props}>
                    {state.pending ? "Deleting…" : "Delete forever"}
                  </Button>
                )}
                value="confirm"
                data-agent-confirm={confirm}
                action={
                  settings.slow
                    ? async () => {
                        await wait(1200);
                      }
                    : undefined
                }
              />
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button
          variant="outline"
          disabled={!deleted}
          onClick={() => {
            setDeleted(false);
          }}
        >
          Restore project
        </Button>
      </div>
    </div>
  );
};

export { AlertDialogBench };
