import type { Settings } from "@/lab/types";

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
  { value: "owner", label: "Owner", disabled: true },
];

const literal = (role: (typeof roles)[number]) =>
  `  { value: "${role.value}", label: "${role.label}"${role.disabled === true ? ", disabled: true" : ""} },`;

const selectCode = (settings: Settings) => {
  const root = [
    settings.multiple && "multiple",
    settings.items && "items={roles}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="role"',
    'placeholder="Select a role"',
  ].filter(Boolean);
  const content = settings.align ? " alignItemWithTrigger" : "";
  const guards = [
    settings.confirm && 'data-agent-confirm="Changes the role"',
    settings.secret && "data-agent-secret",
  ].filter(Boolean);
  const cancel = settings.cancel
    ? [
        "onValueChange={(value, details) => {",
        '  if (details.source === "agent") details.cancel();',
        "}}",
      ]
    : [];

  const select = `<Select
${[...root, ...cancel].map((line) => `  ${line}`).join("\n")}
>
  <SelectLabel>Role</SelectLabel>
  <SelectTrigger className="w-full">
    <SelectValue />
  </SelectTrigger>
  <SelectContent${content}>
    {roles.map((role) => (
      <SelectItem key={role.value} value={role.value} disabled={role.disabled}>
        {role.label}
        <SelectItemIndicator />
      </SelectItem>
    ))}
  </SelectContent>
</Select>`;
  const wrapper = ['className="flex w-64 flex-col gap-2"', settings.rtl && 'dir="rtl"', ...guards]
    .filter(Boolean)
    .join(" ");
  const body = `<div ${wrapper}>
${select.replaceAll(/^/gmu, "  ")}
</div>`;

  return `import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const roles = [
${roles.map(literal).join("\n")}
];

function RoleSelect() {
  return (
${body.replaceAll(/^/gmu, "    ")}
  );
}

export { RoleSelect };
`;
};

export { selectCode, roles };
