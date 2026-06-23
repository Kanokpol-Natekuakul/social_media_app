import { db } from "./db";

export async function getTrendingHashtags() {
  try {
    const group = await db.postHashtag.groupBy({
      by: ["hashtagName"],
      _count: {
        postId: true,
      },
      orderBy: {
        _count: {
          postId: "desc",
        },
      },
      take: 5,
    });

    return group.map((item) => ({
      name: item.hashtagName,
      count: item._count.postId,
    }));
  } catch (err) {
    console.error("Error fetching trending hashtags:", err);
    return [];
  }
}
