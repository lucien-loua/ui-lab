import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "@/components/ui/tooltip";

// `shortcut` only shows the keys. Whoever owns the action binds them with useShortcut.
function Hint({
  label,
  shortcut,
  closeOnPress,
  children,
}: {
  label: string;
  shortcut?: string;
  closeOnPress?: boolean;
  children: React.ReactElement;
}) {
  return (
    <Tooltip shortcut={shortcut} closeOnPress={closeOnPress}>
      <TooltipTrigger render={children} />
      <TooltipContent>
        {label}
        {shortcut && <TooltipShortcut />}
      </TooltipContent>
    </Tooltip>
  );
}

export { Hint };
