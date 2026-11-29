// The bench's own width in pixels. Null lets the component take its natural size.
const widthLimits = { min: 120, max: 960, initial: 240 };

const readWidth = (value: unknown) => {
  const width = Math.round(Number(value));
  if (!width) {
    return null;
  }
  return Math.min(widthLimits.max, Math.max(widthLimits.min, width));
};

export { readWidth, widthLimits };
