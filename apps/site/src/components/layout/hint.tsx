import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "@/components/ui/tooltip";

// `shortcut` only shows the keys. Whoever owns the action binds them with useShortcut.
const Hint = ({
  label,
  shortcut,
  closeOnPress,
  children,
}: {
  label: string;
  shortcut?: string;
  closeOnPress?: boolean;
  children: React.ReactElement;
}) => (
  <Tooltip shortcut={shortcut} closeOnPress={closeOnPress}>
    <TooltipTrigger render={children} />
    <TooltipContent>
      {label}
      {shortcut !== undefined && shortcut !== "" && <TooltipShortcut />}
    </TooltipContent>
  </Tooltip>
);

export { Hint };
