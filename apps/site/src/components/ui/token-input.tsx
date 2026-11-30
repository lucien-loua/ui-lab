import { XIcon } from "@phosphor-icons/react";
import {
  TokenInput as TokenInputPrimitive,
  TokenInputEditor as TokenInputEditorPrimitive,
  TokenInputToken as TokenInputTokenPrimitive,
  TokenInputTokenRemove as TokenInputTokenRemovePrimitive,
} from "@ui-sdk/react/token-input";
import { cx } from "@/lib/cx";

const TokenInputEditor = ({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputEditorPrimitive>) => (
  <TokenInputEditorPrimitive
    className={cx(
      "min-h-16 w-full rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent px-2.5 py-1 text-sm leading-7 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 data-empty:before:pointer-events-none data-empty:before:float-start data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)] bg-input/50",
      className,
    )}
    {...props}
  />
);

const TokenInputToken = ({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputTokenPrimitive>) => (
  <TokenInputTokenPrimitive
    className={cx(
      "inline-flex h-6 items-center gap-1 rounded-sm bg-background ps-2 pe-0.5 has-data-readonly:pe-2 align-middle text-xs font-medium ring-1 ring-foreground/10 data-selected:ring-2 data-selected:ring-ring data-unresolved:text-destructive",
      className,
    )}
    {...props}
  />
);

const TokenInputTokenRemove = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TokenInputTokenRemovePrimitive>) => (
  <TokenInputTokenRemovePrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 size-6 data-readonly:hidden",
      className,
    )}
    {...props}
  >
    {children ?? <XIcon aria-hidden />}
  </TokenInputTokenRemovePrimitive>
);

// Left alone, ui-sdk takes from an agent a part that is neither text nor a token, and rendering it
// crashes the field (vercel-labs/ui#1598). A canceled `setValue` reads as success once the value
// holds a token (vercel-labs/ui#1600), so this throws instead: the step fails with this sentence and
// nothing changes.
const isPart = (part: unknown) =>
  typeof part === "string" ||
  (typeof part === "object" &&
    part !== null &&
    "type" in part &&
    typeof part.type === "string" &&
    "value" in part &&
    typeof part.value === "string" &&
    "label" in part &&
    typeof part.label === "string");

const TokenInput = ({
  onValueChange,
  ...props
}: React.ComponentProps<typeof TokenInputPrimitive>) => (
  <TokenInputPrimitive
    onValueChange={(value, details) => {
      if (details.source === "agent" && !value.every(isPart)) {
        throw new TypeError("A part must be text, or a token with a type, a value and a label.");
      }
      onValueChange?.(value, details);
    }}
    {...props}
  />
);

export { TokenInputEditor, TokenInputToken, TokenInputTokenRemove, TokenInput };
