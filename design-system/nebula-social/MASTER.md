# Design System Master File - Nebula Social

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Nebula Social  
**Theme:** Tech-Noir Dark Glassmorphism  
**Target:** Modern Microblogging Platform  

---

## 🎨 Global Design Tokens

### Color Palette (Dark Glassmorphism)

| Role | Color Value / Tailwind | CSS Variable | Usage |
|------|------------------------|--------------|-------|
| **Primary Accent** | Pink Glow (`#EC4899`) | `--color-pink` | Primary actions, highlights, active icons |
| **Secondary Accent** | Violet Glow (`#8B5CF6`) | `--color-violet` | Secondary accents, gradient fills, tag badges |
| **Active Glow** | Indigo Accent (`#6366F1`) | `--color-indigo` | Focus outlines, link hover highlights |
| **Background Dark** | Pure Deep Black (`#0A0A0A`) | `--color-bg-dark` | Overall app body canvas |
| **Glass Base** | Semi-trans. Dark (`rgba(24,24,27,0.6)`) | `--color-glass` | Cards, Sidebar and main feed containers |
| **Border Translucent** | Translucent White (`rgba(255,255,255,0.08)`) | `--color-border-glass` | Borders of cards, items and inputs |
| **Text Primary** | Crisp White (`#FFFFFF`) | `--color-text-primary` | Headings, active label text |
| **Text Secondary** | Muted Silver-Gray (`#D4D4D8`) | `--color-text-secondary` | Body text, readable post contents |
| **Text Muted** | Dark Muted Gray (`#71717A`) | `--color-text-muted` | Subtexts, timestamps, counters |

### Typography

- **Font Family:** `Outfit`, `Inter`, sans-serif (Google Fonts loaded in Layout)
- **Scale:**
  - `h1`: 32px / 2rem, Bold
  - `h2`: 24px / 1.5rem, Semibold
  - `h3`: 18px / 1.125rem, Semibold
  - `body`: 15px / 0.9375rem, Regular
  - `small`: 12px / 0.75rem, Medium (timestamps, counters)

### Spacing Scale
- `space-xs`: `4px` / `0.25rem`
- `space-sm`: `8px` / `0.5rem`
- `space-md`: `16px` / `1rem`
- `space-lg`: `24px` / `1.5rem`
- `space-xl`: `32px` / `2rem`

### Shadows & Glows
- `--shadow-glass`: `0 8px 32px 0 rgba(0, 0, 0, 0.37)`
- `--glow-pink`: `shadow-[0_0_15px_rgba(236,72,153,0.15)]`
- `--glow-violet`: `shadow-[0_0_15px_rgba(139,92,246,0.15)]`

---

## 🧩 Standard Component Specifications

### 1. Glass Card Container (`.card-glass`)
```css
.card-glass {
  background-color: rgba(24, 24, 27, 0.4);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.card-glass:hover {
  border-color: rgba(236, 72, 153, 0.2);
  box-shadow: 0 0 15px rgba(236, 72, 153, 0.08), 0 8px 32px 0 rgba(0, 0, 0, 0.3);
}
```

### 2. Buttons
- **Primary Glow Button (`.btn-glow`):**
  - Gradient: `from-violet-600 to-pink-600`
  - Hover: `hover:from-violet-500 hover:to-pink-500 hover:shadow-[0_0_15px_rgba(236,72,153,0.3)]`
  - Style: `px-4 py-2 rounded-lg text-white font-medium cursor-pointer transition-all duration-200`
- **Secondary Glass Button (`.btn-glass`):**
  - Background: `bg-white/5`
  - Border: `border-white/10 hover:border-pink-500/30 hover:bg-white/10`
  - Style: `px-4 py-2 rounded-lg text-white font-medium cursor-pointer transition-all duration-200`

### 3. Text Inputs (`.input-glass`)
```css
.input-glass {
  background-color: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  color: white;
  padding: 10px 14px;
  transition: all 0.2s ease;
}
.input-glass:focus {
  border-color: #EC4899;
  outline: none;
  box-shadow: 0 0 10px rgba(236, 72, 153, 0.2);
  background-color: rgba(255, 255, 255, 0.06);
}
```

### 4. Modals & Overlays
```css
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
}
.modal-content {
  background-color: rgba(20, 20, 20, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 24px;
  max-width: 480px;
  width: 90%;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(236, 72, 153, 0.1);
}
```

---

## 🚫 Anti-Patterns (UI-UX Pro Max Constraints)
- ❌ **No Emojis as Icons** - Use standard SVG icons (e.g. Lucide-React). Emojis look amateurish in professional interfaces.
- ❌ **No Missing Cursors** - Clickable elements must have `cursor-pointer`.
- ❌ **No Sudden Hovers** - State changes must use CSS transitions (e.g. `duration-200 ease-in-out`).
- ❌ **No Pure Gray Backgrounds** - Use tinted dark colors (e.g., slate/zinc darks `bg-[#0A0A0A]` or `bg-zinc-950`) to maintain premium visual depth.

---

## 📋 Pre-Delivery Checklist
- [ ] Visual elements use consistent SVG icons from `lucide-react`.
- [ ] No emoji icons present in menus or control items.
- [ ] Clickable controls have `cursor-pointer`.
- [ ] Interactive changes (toggles, button hovers) have smooth transitions (150-300ms).
- [ ] Color contrast is verified (Text primary `#fff`, text secondary `#d4d4d8` over dark glass).
- [ ] UI is fully responsive from 375px (mobile) to 1440px (desktop).
- [ ] Clear danger zones and confirmations (using glassmorphic modal overlay) for destructive actions.
