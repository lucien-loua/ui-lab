import { Demo } from "@/components/showcase/demo";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

function OverlayDemos() {
  return (
    <>
      <Demo name="Dialog">
        <Dialog>
          <DialogTrigger>Share</DialogTrigger>
          <DialogBackdrop />
          <DialogContent>
            <DialogTitle>Share link</DialogTitle>
            <DialogDescription>Anyone who has this link can view it.</DialogDescription>
            <div className="flex justify-end">
              <DialogClose render={<Button />}>Done</DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </Demo>
      <Demo name="Alert Dialog">
        <AlertDialog>
          <AlertDialogTrigger>Delete project</AlertDialogTrigger>
          <AlertDialogBackdrop />
          <AlertDialogContent>
            <AlertDialogTitle>Delete this project?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes the project and its files.
            </AlertDialogDescription>
            <div className="flex justify-end gap-2">
              <AlertDialogClose>Cancel</AlertDialogClose>
              <AlertDialogClose value="confirm" render={<Button variant="destructive" />}>
                Delete
              </AlertDialogClose>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </Demo>
      <Demo name="Drawer">
        {(["bottom", "right"] as const).map((side) => (
          <Drawer key={side} side={side}>
            <DrawerTrigger>Open {side} drawer</DrawerTrigger>
            <DrawerBackdrop />
            <DrawerContent>
              {side === "bottom" && <DrawerHandle aria-label="Resize drawer" />}
              <DrawerTitle>Move goal</DrawerTitle>
              <DrawerDescription>Set your daily activity goal.</DrawerDescription>
              <DrawerClose>Close</DrawerClose>
            </DrawerContent>
          </Drawer>
        ))}
      </Demo>
      <Demo name="Popover">
        <Popover>
          <PopoverTrigger>Open popover</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Share this document</PopoverTitle>
            <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
            <PopoverClose>Close</PopoverClose>
          </PopoverContent>
        </Popover>
      </Demo>
      <Demo name="Tooltip">
        <Tooltip>
          <TooltipTrigger>Hover me</TooltipTrigger>
          <TooltipContent>Add to library</TooltipContent>
        </Tooltip>
      </Demo>
      <Demo name="Hover Card">
        <HoverCard>
          <HoverCardTrigger href="#hover-card">@hollis</HoverCardTrigger>
          <HoverCardContent>
            <p className="font-medium">Hollis Grant</p>
            <p className="text-muted-foreground">Design engineer on the payments team.</p>
          </HoverCardContent>
        </HoverCard>
      </Demo>
    </>
  );
}

export { OverlayDemos };
