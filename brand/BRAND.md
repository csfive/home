# csfive Brand Kit

**Mark:** Compass Sail & Hull (`4B` · 尺规满帆与船首)  
**Bio:** A ship in harbor is safe, but that is not what ships are built for.

## 1. Geometry (Compass & Straightedge — Pure Integer `64 × 64` Grid)

Built as **2 concise `<path>` elements** (`228` bytes) inside an exact `48 × 48` bounding square (`x = 8..56`, `y = 8..56`, `8` unit margins on all four sides):

| Element                            | Coordinates / Formula (`64 × 64` grid)                      |
| ---------------------------------- | ----------------------------------------------------------- |
| Main sail (compass quarter-circle) | `M26 8A30 30 0 0 1 56 38H26Z` (`R = 30`, center `(26, 38)`) |
| Jib sail (straightedge triangle)   | `M21 16V38H8Z` (`5` unit mast gap `x = 21..26`)             |
| Hull (straightedge trapezoid)      | `M8 44H56L46 56H18Z` (`6` unit waterline gap `y = 38..44`)  |

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="csfive">
  <path fill="currentColor" d="M26 8A30 30 0 0 1 56 38H26ZM21 16V38H8Z"/>
  <path fill="currentColor" d="M8 44H56L46 56H18Z"/>
</svg>
```

## 2. Palette

Monochrome neutral identity with an optional deep maritime navy for square avatars and badges.

| Role              | Name          | HEX       | RGB             |
| ----------------- | ------------- | --------- | --------------- |
| **Light Ink**     | Drafting Ink  | `#171717` | `23, 23, 23`    |
| **Light Paper**   | Warm Vellum   | `#F6F5F2` | `246, 245, 242` |
| **Dark Ink**      | Chalk White   | `#F5F5F3` | `245, 245, 243` |
| **Dark Ground**   | Obsidian      | `#0C0C0C` | `12, 12, 12`    |
| **Avatar Accent** | Maritime Navy | `#13315C` | `19, 49, 92`    |

## 3. Files in `brand/`

- `csfive-mark.svg` — Universal `currentColor` master (`64 × 64`, 228 B)
- `csfive-mark-black.svg` / `.png` (`512×512`) — One-color black master
- `csfive-mark-white.svg` / `.png` (`512×512`) — One-color white (reversed) master
- `csfive-mark-navy.svg` / `.png` (`512×512`) — One-color maritime navy master
- `csfive-avatar-dark.svg` / `.png` (`1024×1024`) — High-DPI GitHub org avatar (obsidian ground + chalk mark)
- `csfive-avatar-navy.svg` / `.png` (`1024×1024`) — High-DPI GitHub org avatar (maritime navy ground + chalk mark)
- `csfive-avatar-light.svg` / `.png` (`1024×1024`) — High-DPI GitHub org avatar (warm vellum ground + ink mark)
