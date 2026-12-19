import type { VehicleDetails } from "@/public/type";

function clean(value?: string) {
  const text =
    typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
  return /^(?:n\/?a|null|undefined|-)$/i.test(text) ? "" : text;
}

// Remove complete specification tokens only. Never truncate a model badge
// just because it happens to end with the same letters as a gearbox or fuel.
const specSuffix =
  /(?:^|\s+)(?:\(\d+\s*ps\)|\(s\/s\)|Euro\s*\d+|\d+WD|Semi-Auto|Auto|Manual|CVT|MHEV|PHEV|BEV|Petrol|Diesel|Hybrid|TFSI|TDI|TSI|Quattro|\d+dr)$/i;

function displayBadge(make: string, model: string, raw: string) {
  let badge = raw.replace(/^\d{1,2}\.\d+\s+(?:V\d+\s+)?/i, "");
  while (specSuffix.test(badge)) badge = badge.replace(specSuffix, "");

  // These trade suffixes are ambiguous outside their specific model lines.
  if (/^Mercedes(?:[ -]Benz)?$/i.test(make) && /^CLA$/i.test(model))
    return badge.replace(/\s+D A$/i, "");
  if (/^Jaguar$/i.test(make) && /^F[ -]Pace$/i.test(model))
    return badge.replace(/\s+D MHEV AWD$/i, "");
  return badge;
}

// DealerKit sometimes includes the model within the derivative (RS Q8 Vorsprung).
// Match whole words so a 911 is not confused with a longer model number.
function combine(name: string, detail: string) {
  if (!name || !detail) return name || detail;
  const left = " " + name.toLowerCase() + " ";
  const right = " " + detail.toLowerCase() + " ";
  if (left.includes(right)) return name;
  if (right.includes(left)) return detail;
  return name + " " + detail;
}

function modelWithBadge(model: string, derivative: string, trim: string) {
  const variant = combine(model, derivative);
  return variant === model ? combine(model, trim) : variant;
}

// DealerKit can split "991 4S" (trim) and "Targa 4S" (derivative).
// Keep a generation supplied by the feed, never infer it from registration year.
const generationCode = /(?:^|\s)\(?(99[12](?:\.[12])?)\)?(?=\s|$)/g;

function porscheGeneration(fields: string[]) {
  const codes = fields.flatMap((field) =>
    Array.from(field.matchAll(generationCode), (match) => match[1]),
  );
  // "991" and "991.2" agree. Conflicting codes cannot identify a guide.
  if (!codes.length) return;
  const mostSpecific = codes.sort((a, b) => b.length - a.length)[0];
  return codes.every((code) => mostSpecific.startsWith(code))
    ? mostSpecific
    : undefined;
}

export function stockIdentity(vehicle: Partial<VehicleDetails>) {
  const year = String(vehicle.year ?? "").trim();
  const make = clean(vehicle.manufacturer);
  const model = clean(vehicle.model);
  const is911 = /^porsche$/i.test(make) && /\b911\b/.test(model);
  const trim = clean(vehicle.trim);
  const derivative = displayBadge(make, model, clean(vehicle.derivative));
  // Do not attach 911 trim or body styles to a Cayman or Boxster when
  // a record carries conflicting details from another car.
  const otherPorsche =
    /^porsche$/i.test(make) && /\b(?:718|Cayman|Boxster)\b/i.test(model);
  const foreignBadge = /\b(?:911|99[12]|Targa|Carrera)\b/i;
  const fields = [
    model,
    ...[derivative, trim].map((value) =>
      otherPorsche && foreignBadge.test(value) ? "" : value,
    ),
  ];
  const generation = is911 ? porscheGeneration(fields) : undefined;
  const [base, badge, fallback] = is911
    ? fields.map((field) => clean(field.replace(generationCode, " ")))
    : fields;
  const variant = modelWithBadge(base, badge, fallback);
  const modelName = (
    generation ? variant.replace(/\b911\b/, `911 (${generation})`) : variant
  ).replace(/\b(\d+)s\b/g, "$1S");
  const name = combine(make, modelName);
  const prefix = /^(19|20)\d{2}$/.test(year) ? year + " " : "";
  return {
    make,
    model: base,
    modelName,
    generation,
    name: prefix + (name || "Vehicle"),
  };
}

export function stockTitle(vehicle: Partial<VehicleDetails>): string {
  return `${stockIdentity(vehicle).name} | V12 Automobil`;
}
