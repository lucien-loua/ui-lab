import { CaretRightIcon } from "@phosphor-icons/react";
import {
  TreeGroup as TreeGroupPrimitive,
  TreeItems as TreeItemsPrimitive,
  Tree as TreePrimitive,
  TreeItem as TreeItemPrimitive,
  TreeItemLabel as TreeItemLabelPrimitive,
  TreeItemIndicator as TreeItemIndicatorPrimitive,
  TreeItemCheckbox as TreeItemCheckboxPrimitive,
} from "@ui-sdk/react/tree";
import { cx } from "@/lib/cx";
import { isTextList } from "@/lib/text-list";

const Tree = ({
  className,
  onCheckedChange,
  ...props
}: React.ComponentProps<typeof TreePrimitive>) => (
  <TreePrimitive
    className={cx("flex w-full flex-col text-sm **:data-[slot=tree-group]:ms-5", className)}
    onCheckedChange={(checked, details) => {
      if (details.source === "agent" && !isTextList(checked)) {
        details.cancel();
        return;
      }
      onCheckedChange?.(checked, details);
    }}
    {...props}
  />
);

const TreeItem = ({ className, ...props }: React.ComponentProps<typeof TreeItemPrimitive>) => (
  <TreeItemPrimitive
    className={cx(
      "group/tree-item outline-none [&:focus-visible>[data-slot=tree-label]]:ring-3 [&:focus-visible>[data-slot=tree-label]]:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const TreeItemLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof TreeItemLabelPrimitive>) => (
  <TreeItemLabelPrimitive
    className={cx(
      "flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 select-none hover:bg-muted [[data-slot=tree-item][data-selected]>&]:bg-accent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const TreeItemIndicator = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TreeItemIndicatorPrimitive>) => (
  <TreeItemIndicatorPrimitive
    className={cx(
      "text-muted-foreground transition-transform data-expanded:rotate-90 rtl:data-expanded:-rotate-90",
      className,
    )}
    {...props}
  >
    {children ?? <CaretRightIcon aria-hidden className="rtl:rotate-180" />}
  </TreeItemIndicatorPrimitive>
);

const TreeItemCheckbox = ({
  className,
  ...props
}: React.ComponentProps<typeof TreeItemCheckboxPrimitive>) => (
  <TreeItemCheckboxPrimitive
    className={cx(
      "flex size-4 items-center justify-center rounded-[calc(var(--radius)-6px)] border border-transparent inset-ring bg-clip-padding inset-ring-foreground/30 data-checked:bg-primary",
      className,
    )}
    {...props}
  />
);

// The library only spots its own TreeGroup to make an item a branch, so it isn't wrapped.
const TreeGroup = TreeGroupPrimitive;

const TreeItems = (props: React.ComponentProps<typeof TreeItemsPrimitive>) => (
  <TreeItemsPrimitive {...props} />
);

export { Tree, TreeItem, TreeItemLabel, TreeItemIndicator, TreeItemCheckbox, TreeGroup, TreeItems };
