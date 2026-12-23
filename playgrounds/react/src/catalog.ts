export const CATALOG = window.GRID_GALLERY
export const GROUPS = [...new Set(CATALOG.map((entry) => entry.group))]

export function findEntry(name: string | null): GalleryEntry | undefined {
  return CATALOG.find((entry) => entry.name === name)
}

export function getGroupEntries(group: string): GalleryEntry[] {
  return CATALOG.filter((entry) => entry.group === group)
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}
