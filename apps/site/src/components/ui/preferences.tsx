import { Preferences as PreferencesPrimitive } from "@ui-sdk/react/preferences";

const Preferences = (props: React.ComponentProps<typeof PreferencesPrimitive>) => (
  <PreferencesPrimitive {...props} />
);

export { Preferences };
