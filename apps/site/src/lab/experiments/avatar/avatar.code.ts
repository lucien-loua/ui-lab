import type { Settings } from "@/lab/types";

const avatarCode = (settings: Settings) => {
  const group = [
    'className="flex -space-x-1 *:ring-2 *:ring-background"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");
  const third = settings.unnamed ? "" : ' role="img" aria-label="Cursor"';
  const confirm = settings.confirm ? ' data-agent-confirm="Opens the profile"' : "";

  return `import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

function Reviewers({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <div ${group}>
        <Avatar>
          <AvatarImage src="/claude.png" alt="Claude" />
          <AvatarFallback aria-hidden>CL</AvatarFallback>
        </Avatar>
        <Avatar${third}>
          <AvatarFallback aria-hidden>CU</AvatarFallback>
        </Avatar>
        <Avatar role="img" aria-label="3 more reviewers">
          <AvatarFallback aria-hidden>
            <bdi>+3</bdi>
          </AvatarFallback>
        </Avatar>
      </div>
      <Button variant="outline"${confirm} onClick={onOpen}>
        <Avatar className="size-5">
          <AvatarImage src="/claude.png" alt="" />
          <AvatarFallback aria-hidden className="text-[0.625rem]">
            CL
          </AvatarFallback>
        </Avatar>
        View profile
      </Button>
    </>
  );
}

export { Reviewers };
`;
};

export { avatarCode };
