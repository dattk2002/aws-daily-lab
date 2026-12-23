# UI assets

Visual assets are downloaded and imported locally. UI icons use the existing `lucide-react` package. Do not replace missing artwork with custom SVG paths, CSS illustrations or generated images.

| Local file                    | Source                                                                               | Usage and license                                                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/assets/server-room.webp` | [Taylor Vick — cable network](https://unsplash.com/photos/cable-network-M5tzZtFCOfs) | Illustrative infrastructure photo in the practice section. [Unsplash License](https://unsplash.com/license). Photographer credit appears beside the image. |
| `src/assets/cloud.svg`        | [Lucide Cloud SVG](https://github.com/lucide-icons/lucide/blob/main/icons/cloud.svg) | Imported app mark. [Lucide license](https://lucide.dev/license); license text is shipped at `public/licenses/lucide.txt`.                                  |
| `public/favicon.svg`          | Same unmodified Lucide Cloud SVG                                                     | Browser favicon; same license as above.                                                                                                                    |

Assets checked and downloaded on 2026-12-22. The photograph is illustrative; it does not document the learner's AWS resources.

Photo download: `https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85&fm=webp`. The downloaded WebP is 1200 × 673 pixels. The application serves the local file and does not fetch Unsplash at runtime.
