// ui-sdk lets `setValue`, which agents call, hand a text field null, an object or text past
// `maxLength`, none of which a person can type: vercel-labs/ui#1546.
function isTypedText(value: unknown, maxLength?: number) {
  return typeof value === "string" && (maxLength === undefined || value.length <= maxLength);
}

export { isTypedText };
