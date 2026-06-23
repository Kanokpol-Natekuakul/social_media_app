# 2. Database Schema and Authentication Design

We decided to structure our SQLite database with User, Profile, Follow, Post, Comment, and Reaction entities. For security, we will implement a custom session-based authentication mechanism using HTTP-only cookies and password hashing. This keeps our system self-contained, offline-first, and highly controllable without external third-party authentication services.
