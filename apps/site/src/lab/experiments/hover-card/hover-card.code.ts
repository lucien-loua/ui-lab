import type { Settings } from "@/lab/types";

const hoverCardCode = (settings: Settings) => {
  const root = [
    "open={open}",
    settings.disabled && "disabled",
    "onOpenChange={(next) => setOpen(next)}",
  ]
    .filter(Boolean)
    .join(" ");
  const trigger = [
    'href="/claude"',
    'className="font-medium"',
    settings.confirm && 'data-agent-confirm="Opens the profile card"',
  ]
    .filter(Boolean)
    .join(" ");
  const wrapper = [
    'className="text-sm"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

function Reviewer() {
  const [open, setOpen] = useState(false);
  const [following, setFollowing] = useState(false);
  return (
    <p ${wrapper}>
      Reviewed by{" "}
      <HoverCard ${root}>
        <HoverCardTrigger ${trigger}>
          @claude
        </HoverCardTrigger>
          <HoverCardContent${settings.keepMounted ? " keepMounted" : ""}>
            <div className="flex flex-col gap-2">
              <p className="font-medium">Claude</p>
              <p className="text-muted-foreground">Reviews the pull requests on this repo.</p>
              <Button size="sm" variant="outline" onClick={() => setFollowing(!following)}>
                {following ? "Unfollow" : "Follow"}
              </Button>
            </div>
          </HoverCardContent>
      </HoverCard>
    </p>
  );
}

export { Reviewer };
`;
};

export { hoverCardCode };
