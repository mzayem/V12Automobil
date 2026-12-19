// A cylinder count does not tell us whether the engine is flat, inline or V shaped.
export function engineLabel(cc?: number | null, cylinders?: number | null) {
  return [
    cc && Number.isFinite(cc) && cc > 0
      ? `${(Math.round(cc / 100) / 10).toFixed(1)}L`
      : null,
    cylinders && Number.isInteger(cylinders) && cylinders > 0
      ? `${cylinders} ${cylinders === 1 ? "cylinder" : "cylinders"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
