// ui-sdk lets a Tree's `setChecked` and a Command's `setPages`, which agents call, store anything, and
// a value that isn't a list removes the whole page: vercel-labs/ui#1601.
const isTextList = (value: unknown) =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

export { isTextList };
