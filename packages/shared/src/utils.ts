export function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    || "my-studio"
  const suffix = Math.random().toString(36).slice(2, 6)
  return `${base}-${suffix}`
}
