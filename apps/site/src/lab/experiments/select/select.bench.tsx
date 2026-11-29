import type { BenchProps } from "@/lab/types";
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

const SelectBench = ({ settings, confirm, onChange }: BenchProps) => {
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
    <div className="flex flex-col items-stretch gap-2" data-agent-confirm={confirm}>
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
};

export { SelectBench, roles };
