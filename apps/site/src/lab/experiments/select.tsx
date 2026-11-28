import type { BenchProps, Experiment, Settings } from "@/lab/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
  { value: "owner", label: "Owner", disabled: true },
];

function SelectBench({ settings, onChange }: BenchProps) {
  const shared = {
    items: settings.items ? roles : undefined,
    disabled: settings.disabled,
    readOnly: settings.readOnly,
    required: settings.required,
    placeholder: "Select a role",
    name: "role",
    onValueChange: (_: unknown, details: { source: string; cancel: () => void }) => {
      onChange(details);
    },
  };
  const parts = (
    <>
      <SelectLabel>Role</SelectLabel>
      <SelectTrigger className="w-full min-w-52 in-data-sized:min-w-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={settings.align}>
        {roles.map((role) => (
          <SelectItem key={role.value} value={role.value} disabled={role.disabled}>
            {role.label}
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </>
  );
  return (
    <div className="flex flex-col items-stretch gap-2">
      {settings.multiple ? (
        <Select key="multiple" multiple {...shared}>
          {parts}
        </Select>
      ) : (
        <Select key="single" {...shared}>
          {parts}
        </Select>
      )}
    </div>
  );
}

const literal = (role: (typeof roles)[number]) =>
  `  { value: "${role.value}", label: "${role.label}"${role.disabled ? ", disabled: true" : ""} },`;

function code(settings: Settings) {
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
  <SelectTrigger>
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
  const body =
    guards.length || settings.rtl
      ? `<div ${[settings.rtl && 'dir="rtl"', ...guards].filter(Boolean).join(" ")}>
${select.replace(/^/gm, "  ")}
</div>`
      : select;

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
${body.replace(/^/gm, "    ")}
  );
}

export { RoleSelect };
`;
}

const select: Experiment = {
  id: "select",
  name: "Select",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its value and refuses changes." },
    { key: "required", label: "required", description: "The form needs a value." },
    { key: "multiple", label: "multiple", description: "The value becomes a list." },
    {
      key: "items",
      label: "items as data",
      description: "The root knows the options while closed.",
    },
    {
      key: "align",
      label: "alignItemWithTrigger",
      description: "Opens with the selected item on the trigger.",
    },
  ],
  examples: [
    {
      label: "Choose Admin",
      description: "Sets the value by the option's label.",
      steps: [{ ref: "Role", action: "setValue", args: ["Admin"] }],
    },
    {
      label: "Unknown option",
      description: "Asks for a value that doesn't exist.",
      steps: [{ ref: "Role", action: "setValue", args: ["Guest"] }],
    },
    {
      label: "Disabled option",
      description: "Asks for an option that is disabled.",
      steps: [{ ref: "Role", action: "setValue", args: ["Owner"] }],
    },
    {
      label: "Open the list",
      description: "Opens the popup without choosing.",
      steps: [{ ref: "Role", action: "open" }],
    },
    {
      label: "Set, then check",
      description: "Chooses Editor, then expects it.",
      steps: [
        { ref: "Role", action: "setValue", args: ["Editor"] },
        { ref: "Role", action: "expect", args: ["Editor"] },
      ],
    },
    { label: "Read the select", description: "Finds it by its label.", query: { text: "Role" } },
    {
      label: "List its options",
      description: "Returns every choice it has.",
      query: { within: "Role" },
    },
    {
      label: "Search an option",
      description: "Keeps the choices matching text.",
      query: { within: "Role", text: "ed" },
    },
    { label: "By kind", description: "Finds every select on the page.", query: { kind: "select" } },
    {
      label: "Unknown name",
      description: "Names a component that isn't there.",
      query: { within: "Team" },
    },
  ],
  code,
  Bench: SelectBench,
};

export { select, SelectBench };
