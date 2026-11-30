import type { Settings } from "@/lab/types";

const separatorCode = (settings: Settings) => {
  const wrapper = [
    `className="flex w-72 gap-4 ${settings.vertical ? "flex-row" : "flex-col"}"`,
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");
  const line = [settings.vertical && 'orientation="vertical"', settings.decorative && "decorative"]
    .filter(Boolean)
    .map((prop) => ` ${prop}`)
    .join("");
  const named = settings.unnamed ? "" : ' role="group" aria-label={name}';
  const confirm = settings.confirm
    ? ' data-agent-confirm={name === "Account" ? "Deletes your account" : undefined}'
    : "";

  return `import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

function DangerZone({ onDelete }: { onDelete: (name: string) => void }) {
  const group = (name: string) => (
    <div${named} className="flex flex-col items-start gap-2">
      <p className="text-sm">{name}</p>
      <Button variant="outline"${confirm} onClick={() => onDelete(name)}>
        Delete
      </Button>
    </div>
  );
  return (
    <div ${wrapper}>
      {group("Draft")}
      <Separator${line} />
      {group("Account")}
    </div>
  );
}

export { DangerZone };
`;
};

export { separatorCode };
