-- CreateTable
CREATE TABLE "Hashtag" (
    "name" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PostHashtag" (
    "postId" TEXT NOT NULL,
    "hashtagName" TEXT NOT NULL,

    PRIMARY KEY ("postId", "hashtagName"),
    CONSTRAINT "PostHashtag_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PostHashtag_hashtagName_fkey" FOREIGN KEY ("hashtagName") REFERENCES "Hashtag" ("name") ON DELETE CASCADE ON UPDATE CASCADE
);
