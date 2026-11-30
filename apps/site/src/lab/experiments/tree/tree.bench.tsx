import { FileIcon, FolderIcon, FolderOpenIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Result } from "@/lab/experiments/result";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
} from "@/components/ui/tree";
import type { BenchProps } from "@/lab/types";

interface Node {
  value: string;
  label: string;
  children?: Node[];
  disabled?: boolean;
}

const files: Node[] = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
      {
        value: "app/settings",
        label: "settings",
        children: [{ value: "app/settings/page.tsx", label: "page.tsx" }],
      },
    ],
  },
  {
    value: "components",
    label: "components",
    children: [
      { value: "components/button.tsx", label: "button.tsx" },
      { value: "components/card.tsx", label: "card.tsx" },
    ],
  },
  { value: "package.json", label: "package.json" },
  { value: ".env", label: ".env", disabled: true },
];

const Items = ({ items, checkable }: { items: Node[]; checkable: boolean }) =>
  items.map((item) => (
    <TreeItem key={item.value} value={item.value} disabled={item.disabled}>
      <TreeItemLabel>
        {item.children === undefined ? (
          <>
            <span aria-hidden className="size-4 shrink-0" />
            <FileIcon aria-hidden />
          </>
        ) : (
          <>
            <TreeItemIndicator />
            <FolderIcon aria-hidden className="group-data-expanded/tree-item:hidden" />
            <FolderOpenIcon aria-hidden className="hidden group-data-expanded/tree-item:block" />
          </>
        )}
        {checkable && <TreeItemCheckbox />}
        <span>{item.label}</span>
      </TreeItemLabel>
      {item.children !== undefined && (
        <TreeGroup>
          <Items items={item.children} checkable={checkable} />
        </TreeGroup>
      )}
    </TreeItem>
  ));

const TreeBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [opened, setOpened] = useState("Nothing");
  const shared = {
    "aria-label": "Project files",
    defaultExpanded: ["app"],
    activation: settings.manual ? ("manual" as const) : ("automatic" as const),
    disabled: settings.disabled,
    "data-agent-confirm": confirm,
    onExpandedChange: (_: string[], details: { source: string; cancel: () => void }) => {
      onChange(details);
    },
    onAction: (value: string) => {
      setOpened(value);
    },
  };
  const renderTree = () => {
    if (settings.checkable) {
      return (
        <Tree
          key="checkable"
          mode="none"
          checkable
          {...shared}
          onCheckedChange={(_, details) => {
            onChange(details);
          }}
        >
          <Items items={files} checkable />
        </Tree>
      );
    }
    if (settings.multiple) {
      return (
        <Tree
          key="multiple"
          mode="multiple"
          defaultValue={["app/page.tsx"]}
          {...shared}
          onValueChange={(_, details) => {
            onChange(details);
          }}
        >
          <Items items={files} checkable={false} />
        </Tree>
      );
    }
    return (
      <Tree
        key="single"
        mode="single"
        defaultValue="app/page.tsx"
        {...shared}
        onValueChange={(_, details) => {
          onChange(details);
        }}
      >
        <Items items={files} checkable={false} />
      </Tree>
    );
  };
  return (
    <div className="flex w-64 flex-col gap-4 in-data-sized:w-full">
      {renderTree()}
      <Result label="Opened file" value={opened} />
    </div>
  );
};

export { TreeBench, files };
