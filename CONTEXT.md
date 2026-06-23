# Social Media App

A modern microblogging application featuring short-form content sharing, user relationships, and custom feeds.

## Language

**User**:
A registered account in the system responsible for authentication and ownership of data.
_Avoid_: Member, Account

**Profile**:
The public-facing information of a User, such as nickname, bio, and avatar.
_Avoid_: UserInfo, AccountDetails

**Post**:
A short-form message published by a User containing text, optional media attachments, and metadata.
_Avoid_: Tweet, Message, Status, Article

**Follow**:
A directional relationship between two Users, where a Follower subscribes to a Followee's updates.
_Avoid_: Friend, Connection

**Reaction**:
An expression of feedback on a Post (e.g., Like, Love).
_Avoid_: Like, Vote
