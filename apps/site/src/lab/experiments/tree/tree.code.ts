import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const treeCode = (settings: Settings) => {
  const modeOf = () => {
    if (settings.checkable) {
      return "none";
    }
    return settings.multiple ? "multiple" : "single";
  };
  const mode = modeOf();
  const root = [
    'aria-label="Project files"',
    `mode="${mode}"`,
    settings.checkable && "checkable",
    !settings.checkable &&
      (settings.multiple ? 'defaultValue={["app/page.tsx"]}' : 'defaultValue="app/page.tsx"'),
    'defaultExpanded={["app"]}',
    settings.manual && 'activation="manual"',
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the tree"',
    "onAction={(value) => setOpened(value)}",
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const wrapper = ['className="flex w-64 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { FileIcon, FolderIcon, FolderOpenIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Tree,
  TreeGroup,
  TreeItem,
${settings.checkable ? "  TreeItemCheckbox,\n" : ""}  TreeItemIndicator,
  TreeItemLabel,
} from "@/components/ui/tree";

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

const Items = ({ items }: { items: Node[] }) =>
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
${settings.checkable ? "        <TreeItemCheckbox />\n" : ""}        <span>{item.label}</span>
      </TreeItemLabel>
      {item.children !== undefined && (
        <TreeGroup>
          <Items items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ));

function ProjectFiles() {
  const [opened, setOpened] = useState("Nothing");
  return (
    <div ${wrapper}>
      <Tree
${indent(root.join("\n"), 8)}
      >
        <Items items={files} />
      </Tree>
      <Field>
        <FieldLabel>Opened file</FieldLabel>
        <Input readOnly value={opened} />
      </Field>
    </div>
  );
}

export { ProjectFiles };
`;
};

export { treeCode };
