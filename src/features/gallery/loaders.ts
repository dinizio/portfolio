import "server-only";

import { listGalleryItems } from "./data-access";
import type { GalleryItem } from "./gallery-item";

export function listGallery(): GalleryItem[] {
  return listGalleryItems();
}
