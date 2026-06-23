# Settings Page Design Specification

> **PROJECT:** Nebula Social  
> **Generated:** 2026-06-23  
> **Page Route Target:** `/settings`  

> ⚠️ **IMPORTANT:** Rules in this file **override** the Master file (`design-system/MASTER.md`).
> Refer to the Master file for global variables, default glass styles, and typography.

---

## 📐 Layout & Structure

The Settings page uses a **Two-Column Split Layout** within a single glass container to keep settings organized and scannable.

### Column 1: Settings Navigation Sidebar (Left, 1/3 Width on desktop)
- Width: `w-full md:w-80`
- Border: Right border separating sidebar and content (`border-white/10` / `border-r`)
- Spacing: Standard list spacing with `space-y-1`
- Active nav item style: Muted glowing accent background (`bg-pink-500/10 text-pink-400 border-l-2 border-pink-500`)
- Inactive nav item style: Muted hover feedback (`text-zinc-400 hover:text-white hover:bg-white/5 transition-all`)
- Icons: Left-aligned Lucide icons (`User`, `Shield`, `MessageSquare`, `Eye`, `Trash2`) sized at `w-5 h-5`.

### Column 2: Settings Detail Content (Right, 2/3 Width on desktop)
- Width: Flex-1
- Padding: `p-6 md:p-8`
- Subsections: Separated by clear cards (`card-glass`) grouping settings.
- Section Headers: Crisp labels with subtext detailing what each settings group modifies.

---

## 🎨 Settings Control Components

### 1. Toggle Switch (`.settings-switch`)
- **Container**: Translucent track with rounded capsule pill shape (`w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer`).
  - Active: `bg-gradient-to-r from-violet-600 to-pink-600`
  - Inactive: `bg-zinc-800`
- **Knob**: Sliding circular dot inside (`w-5 h-5 bg-white rounded-full transition-transform duration-200 transform shadow-md`).
  - Active position: `translate-x-5`
  - Inactive position: `translate-x-1`

### 2. Danger Zone Card (`.settings-danger-card`)
- **Theme**: Red tinted warning card.
- **Card styling**: `bg-red-950/20 border-red-500/20`
- **Glow state**: Hovering causes soft red outer glow (`shadow-[0_0_15px_rgba(239,68,68,0.1)]`).
- **Confirmation dialog**: Any delete/clear triggers the glassmorphic modal with a frosted backdrop filter and dual options (e.g. Confirm vs Cancel).

---

## ⚡ UX Best Practices & Micro-interactions
- **Input Focus Feedback**: Form inputs fade in a glowing border when focused.
- **Unsaved Changes Banner**: If a user modifies settings (like displayName or bio), show a floating glass banner at the bottom (`fixed bottom-6 left-1/2 -translate-x-1/2 bg-zinc-950/90 border border-white/10 backdrop-blur-md px-6 py-3 rounded-full flex items-center justify-between gap-6 shadow-[0_10px_25px_rgba(0,0,0,0.5)] z-40`) showing:
  - "คุณมีข้อมูลที่ยังไม่ได้บันทึก" (You have unsaved changes)
  - Buttons: "ยกเลิก" (Cancel - text style) and "บันทึก" (Save - primary glow button style).
- **Save Status Notification**: When saved successfully, replace banner with a brief checkmark animation or toast indicating success.

---

## 🚫 Avoid
- ❌ Do not use native unstyled browser dropdowns or checkboxes; style them custom using Tailwind properties.
- ❌ Do not place destructive actions (like "ลบบัญชี") alongside common settings without a separate container, color code (red), and a confirmation modal.
