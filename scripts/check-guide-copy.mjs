import { readFileSync } from "node:fs";

const source = new URL("../content/buyers-guides.json", import.meta.url);
const guides = JSON.parse(readFileSync(source, "utf8"));

// Preserve official names, variant keys and URLs. Rephrase editorial copy
// instead of stripping punctuation from the rendered text.
function check(text, location) {
  if (/[\p{Dash}\u00ad]/u.test(text)) {
    console.error(`${location}: rewrite without hyphens or dashes.`);
    process.exitCode = 1;
  }
}

for (const { slug, intro, checks } of guides) {
  check(intro, `${slug} intro`);
  checks.forEach(({ question, answer }, index) => {
    check(question, `${slug} question ${index + 1}`);
    check(answer, `${slug} answer ${index + 1}`);
  });
}

const models = JSON.parse(
  readFileSync(new URL("../content/models.json", import.meta.url), "utf8"),
);
const identifiers = new Set();
for (const { slug, intro, compare, brief } of models) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || identifiers.has(slug))
    throw Error("Invalid model slug " + slug);
  identifiers.add(slug);
  for (const [key, text] of Object.entries({ intro, compare, brief })) {
    if (!text?.trim()) throw Error("Missing model copy for " + slug);
    check(text, slug + " " + key);
  }
}
const published = new Set();
const linkedModels = new Set();
for (const guide of guides.filter((g) => !g.draft)) {
  if (published.has(guide.slug)) throw Error("Duplicate guide " + guide.slug);
  published.add(guide.slug);
  const slug = guide.generation ? guide.slug.replace(/-\d+$/, "") : guide.slug;
  if (!identifiers.has(slug)) throw Error("Missing model for " + guide.slug);
  linkedModels.add(slug);
}
for (const slug of identifiers) {
  if (!linkedModels.has(slug)) throw Error("Missing guide for " + slug);
}
