# Social Media App (Nebula Social)

A modern microblogging application featuring short-form content sharing, user relationships, custom feeds, and dynamic interactions. The project is designed with a premium, tech-noir neon-glassmorphic dark theme.

## Domain Model & Terminology

**User**:
A registered account in the system responsible for authentication and ownership of data.
_Avoid_: Member, Account

**Profile**:
The public-facing information of a User, such as nickname, bio, avatar, and optional cover image.
_Avoid_: UserInfo, AccountDetails

**Post**:
A short-form message published by a User containing text, optional media attachments, and metadata.
_Avoid_: Tweet, Message, Status, Article

**Follow**:
A directional relationship between two Users, where a Follower subscribes to a Followee's updates (Followee).
_Avoid_: Friend, Connection

**Reaction**:
An expression of feedback on a Post (e.g., Like).
_Avoid_: Like, Vote

**Comment**:
A response to a Post or a nested reply to another Comment, creating recursive thread structures.
_Avoid_: Reply (in database model name), ThreadItem

**Message**:
A direct message (DM) shared between two Users. Can include inline media attachments and features status updates (read receipts).
_Avoid_: ChatMessage, DirectMail

**Bookmark**:
A post saved by a User for easy retrieval from a dedicated bookmarks dashboard.
_Avoid_: SavedPost, Favorite

## Technology Stack

- **Framework**: Next.js (App Router, Server Actions)
- **Database**: SQLite database managed via Prisma ORM
- **Styling**: Tailwind CSS + Custom CSS (implementing glassmorphism: frosted borders, blur backdrops, vibrant neon glowing hover indicators)
- **Authentication**: Custom session-based cookie authentication

## Feature Checklist & Implementation Details

1. **User Authentication & Session Management**:
   - Implemented via `Session` model.
   - Credentials checked in Server Actions; sessions set in cookies.
2. **Posts & Character limit Indicator**:
   - Circular SVG indicator (`strokeDashoffset` based on 280-char limit) that glows green, yellow, or red as character counts change.
   - Image attachment support.
3. **Reactions & Bookmarks**:
   - Like toggle on `PostCard`.
   - Toggle bookmark action saves posts to the database; viewable at `/bookmarks`.
4. **Nested Comment Threads & Deletion**:
   - Comments fetching parses linear lists into a recursive tree mapping parent-child relations.
   - Deletion of comments triggers a custom glassmorphic Modal prompt for confirmation.
5. **Direct Messages (DMs)**:
   - Live message rendering with base64 image sending capabilities.
   - Emoji grid popover for quick insertion.
   - Status tracking ("• อ่านแล้ว" / "• ส่งแล้ว") indicating message read status.
6. **Search & Filters**:
   - Live navigation searching for users, posts, or tags, queryable by tab filters (All, Users, Posts).

## 🚀 Deployment Roadmap & Pending Tasks

- [ ] **Database Migration (PostgreSQL)**:
  - [ ] Sign up for a serverless PostgreSQL database (e.g., Supabase, Neon).
  - [ ] Update `prisma/schema.prisma` connection settings:
    - Change `provider = "sqlite"` to `provider = "postgresql"`.
  - [ ] Update environment variable `DATABASE_URL` in `.env`.
  - [ ] Run `npx prisma db push` to push the schema to the cloud database.
- [ ] **Image Storage Integration (Cloudinary / Supabase Storage)**:
  - [ ] Replace Base64 inline storage with a remote file uploader.
  - [ ] Integrate Cloudinary or Supabase Storage for uploading post media and chat image attachments.
  - [ ] Store public image URLs in `Post.imageUrl` and `Message.imageUrl` instead of raw Base64 data.
- [ ] **Vercel / Cloud Deployment**:
  - [ ] Connect the GitHub repository to Vercel.
  - [ ] Configure `DATABASE_URL` as a production environment variable in Vercel.
  - [ ] Run build test and execute production deployment.
