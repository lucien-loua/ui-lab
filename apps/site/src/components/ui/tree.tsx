import { Children, isValidElement } from "react";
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

function Tree({ className, ...props }: React.ComponentProps<typeof TreePrimitive>) {
  return (
    <TreePrimitive
      className={cx("flex w-full flex-col text-sm **:data-[slot=tree-group]:ms-5", className)}
      {...props}
    />
  );
}

// The library only spots its own TreeGroup, so the wrapper has to be looked for here.
function hasGroup(children: React.ReactNode): boolean {
  return Children.toArray(children).some(
    (child) =>
      isValidElement<{ children?: React.ReactNode }>(child) &&
      (child.type === TreeGroup || hasGroup(child.props.children)),
  );
}

function TreeItem({
  className,
  branch,
  children,
  ...props
}: React.ComponentProps<typeof TreeItemPrimitive>) {
  return (
    <TreeItemPrimitive
      className={cx(
        "group/tree-item outline-none [&:focus-visible>[data-slot=tree-label]]:ring-3 [&:focus-visible>[data-slot=tree-label]]:ring-ring/50",
        className,
      )}
      branch={
        branch ?? (typeof children === "function" ? undefined : hasGroup(children) || undefined)
      }
      {...props}
    >
      {children}
    </TreeItemPrimitive>
  );
}

function TreeItemLabel({
  className,
  ...props
}: React.ComponentProps<typeof TreeItemLabelPrimitive>) {
  return (
    <TreeItemLabelPrimitive
      className={cx(
        "flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 select-none hover:bg-muted [[data-slot=tree-item][data-selected]>&]:bg-accent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TreeItemIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TreeItemIndicatorPrimitive>) {
  return (
    <TreeItemIndicatorPrimitive
      className={cx(
        "text-muted-foreground transition-transform data-expanded:rotate-90",
        className,
      )}
      {...props}
    >
      {children ?? <CaretRightIcon aria-hidden className="rtl:rotate-180" />}
    </TreeItemIndicatorPrimitive>
  );
}

function TreeItemCheckbox({
  className,
  ...props
}: React.ComponentProps<typeof TreeItemCheckboxPrimitive>) {
  return (
    <TreeItemCheckboxPrimitive
      className={cx(
        "flex size-4 items-center justify-center rounded-[calc(var(--radius)-6px)] border border-transparent inset-ring bg-clip-padding inset-ring-foreground/30 data-checked:bg-primary",
        className,
      )}
      {...props}
    />
  );
}

function TreeGroup(props: React.ComponentProps<typeof TreeGroupPrimitive>) {
  return <TreeGroupPrimitive {...props} />;
}

function TreeItems(props: React.ComponentProps<typeof TreeItemsPrimitive>) {
  return <TreeItemsPrimitive {...props} />;
}

export { Tree, TreeItem, TreeItemLabel, TreeItemIndicator, TreeItemCheckbox, TreeGroup, TreeItems };
