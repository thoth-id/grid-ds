import type { ComponentType } from 'react'

declare global {
  // Set by catalog.js, which scripts/gallery.py writes.
  interface GalleryEntry {
    gpui: 'full' | 'missing' | 'partial'
    group: string
    height?: number
    name: string
    note?: {
      gpui?: string
      react?: string
    }
    page?: boolean
    react: 'full' | 'missing' | 'partial'
  }

  interface GallerySpecimen {
    label: string
    render: ComponentType
  }

  interface Window {
    GRID_GALLERY: GalleryEntry[]
    // Set by kit.js and filled by the files in specimens/.
    gallery: {
      specimens: Record<string, GallerySpecimen[] | undefined>
    }
  }
}
