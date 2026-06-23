<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent Guidelines & Development Rules

Guidelines for agents maintaining or developing the Nebula Social application.

## 🛠️ Commands Reference

- **Development Server**: `npm run dev` (runs on http://localhost:3000)
- **Database Schema Sync**: `npx prisma db push`
- **Generate Prisma Client**: `npx prisma generate`
- **Prisma Admin Interface**: `npx prisma studio`

## ⚠️ Troubleshooting Next.js Type Pollution

If you run into cryptic TypeScript compilation errors (especially concerning Next.js cache generated typings in `.next/`), run the following command in PowerShell to clear the Next.js cache:
```powershell
Remove-Item -Recurse -Force .next
```
Then restart the development server.

## 🎨 Visual System & Styling Rules

The app uses a customized dark glassmorphism theme:
- **Containers & Cards**: Use borders with opacity (`border-white/10`, `border-pink-500/20`), translucent backdrops (`bg-white/5` or `bg-black/40`), and backdrop filters (`backdrop-blur-md`).
- **Accent Glows**: Soft shadows (`shadow-[0_0_15px_rgba(236,72,153,0.15)]`) using violet, pink, and indigo gradients.
- **Modals & Overlays**: Use a dark, blurred modal overlay:
  ```tsx
  className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
  ```

## 📂 Architecture & Conventions

- **Server Actions**: All DB mutations, session creation, likes, comments, deletion, and bookmark toggles should be implemented in [actions.ts](file:///D:/social_media_app/src/app/actions.ts).
- **Prisma Client**: Imported from `@/lib/db`. Keep in mind that SQLite cascades are configured directly on schema models.
- **Client Components**: Always include `"use client"` at the top of client files (e.g., [CommentCard.tsx](file:///D:/social_media_app/src/components/CommentCard.tsx), [ChatWindow.tsx](file:///D:/social_media_app/src/components/ChatWindow.tsx)).
