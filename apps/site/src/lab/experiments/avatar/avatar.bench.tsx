import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Result } from "@/lab/result";
import type { BenchProps } from "@/lab/types";

const picture = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#525252"/><circle cx="32" cy="24" r="12" fill="#e5e5e5"/><path d="M8 64a24 20 0 0 1 48 0z" fill="#e5e5e5"/></svg>`,
)}`;
// No server is asked: this source fails as soon as it is read.
const missing = "data:image/png;base64,missing";

const AvatarBench = ({ settings, confirm }: BenchProps) => {
  const [opened, setOpened] = useState("Nothing");
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <div className="flex -space-x-1 *:ring-2 *:ring-background">
        <Avatar>
          <AvatarImage src={settings.broken ? missing : picture} alt="Claude" />
          <AvatarFallback aria-hidden>CL</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarImage src={missing} alt="Codex" />
          <AvatarFallback aria-hidden>CX</AvatarFallback>
        </Avatar>
        {/* No image, so the name has to be on the root. */}
        <Avatar {...(settings.unnamed ? {} : { role: "img", "aria-label": "Cursor" })}>
          <AvatarFallback aria-hidden>CU</AvatarFallback>
        </Avatar>
        {/* Initials make one picture, and no `img` can hold them. */}
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
        <Avatar role="img" aria-label="3 more reviewers">
          <AvatarFallback aria-hidden>
            <bdi>+3</bdi>
          </AvatarFallback>
        </Avatar>
      </div>
      <div>
        <Button
          variant="outline"
          data-agent-confirm={confirm}
          onClick={() => {
            setOpened("Profile");
          }}
        >
          <Avatar className="size-5">
            <AvatarImage src={settings.broken ? missing : picture} alt="" />
            <AvatarFallback aria-hidden className="text-[0.625rem]">
              CL
            </AvatarFallback>
          </Avatar>
          View profile
        </Button>
      </div>
      <Result label="Opened" value={opened} />
    </div>
  );
};

export { AvatarBench };
