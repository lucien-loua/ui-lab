import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Result } from "@/lab/result";
import type { BenchProps } from "@/lab/types";

const HoverCardBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState("Pull request");
  const [following, setFollowing] = useState(false);
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <p className="text-sm">
        Reviewed by{" "}
        <HoverCard
          open={open}
          disabled={settings.disabled}
          onOpenChange={(next, details) => {
            if (onChange(details)) {
              setOpen(next);
            }
          }}
        >
          <HoverCardTrigger
            href="#claude"
            className="font-medium"
            data-agent-confirm={confirm}
            // The bench stays on the lab: the link only says which page it would load.
            onClick={(event) => {
              event.preventDefault();
              setPage("Profile");
            }}
          >
            @claude
          </HoverCardTrigger>
          <HoverCardContent keepMounted={settings.keepMounted}>
            <div className="flex flex-col gap-2">
              <p className="font-medium">Claude</p>
              <p className="text-muted-foreground">Reviews the pull requests on this repo.</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setFollowing(!following);
                }}
              >
                {following ? "Unfollow" : "Follow"}
              </Button>
            </div>
          </HoverCardContent>
        </HoverCard>
      </p>
      <Result label="Page" value={page} />
      <Result label="Following" value={following ? "Yes" : "No"} />
    </div>
  );
};

export { HoverCardBench };
