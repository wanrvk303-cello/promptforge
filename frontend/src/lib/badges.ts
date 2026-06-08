import insforge from "./insforge";

export interface BadgeCondition {
  name: string;
  check: (stats: UserStats) => boolean;
}

interface UserStats {
  postCount: number;
  maxPostVotes: number;
  maxAnswerVotes: number;
  maxViews: number;
  reputation: number;
  voteCount: number;
}

export const badgeConditions: BadgeCondition[] = [
  {
    name: "First Post",
    check: (stats) => stats.postCount >= 1,
  },
  {
    name: "Popular Question",
    check: (stats) => stats.maxPostVotes >= 10,
  },
  {
    name: "Good Answer",
    check: (stats) => stats.maxAnswerVotes >= 5,
  },
  {
    name: "Great Answer",
    check: (stats) => stats.maxAnswerVotes >= 25,
  },
  {
    name: "Famous Question",
    check: (stats) => stats.maxViews >= 100,
  },
  {
    name: "Notable Question",
    check: (stats) => stats.maxViews >= 1000,
  },
  {
    name: "Guru",
    check: (stats) => stats.reputation >= 500,
  },
  {
    name: "Contributor",
    check: (stats) => stats.voteCount >= 20,
  },
];

export async function getUserStats(userId: string): Promise<UserStats> {
  const { data: posts } = await insforge.database
    .from("posts")
    .select("upvotes, downvotes, view_count")
    .eq("author_id", userId);

  const { data: answers } = await insforge.database
    .from("answers")
    .select("upvotes, downvotes")
    .eq("author_id", userId);

  const { data: votes } = await insforge.database
    .from("votes")
    .select("id")
    .eq("user_id", userId);

  const { data: profile } = await insforge.database
    .from("profiles")
    .select("reputation")
    .eq("id", userId)
    .single();

  const postCount = posts?.length || 0;
  const maxPostVotes = posts
    ? Math.max(0, ...posts.map((p) => p.upvotes))
    : 0;
  const maxViews = posts
    ? Math.max(0, ...posts.map((p) => p.view_count || 0))
    : 0;
  const maxAnswerVotes = answers
    ? Math.max(0, ...answers.map((a) => a.upvotes))
    : 0;

  return {
    postCount,
    maxPostVotes,
    maxAnswerVotes,
    maxViews,
    reputation: profile?.reputation || 0,
    voteCount: votes?.length || 0,
  };
}

export async function checkAndAwardBadges(userId: string): Promise<string[]> {
  const stats = await getUserStats(userId);
  const awardedBadges: string[] = [];

  const { data: existingBadges } = await insforge.database
    .from("user_badges")
    .select("badge_id, badges(name)")
    .eq("user_id", userId);

  const existingBadgeNames = new Set(
    existingBadges?.map((eb: any) => eb.badges?.name) || []
  );

  const { data: allBadges } = await insforge.database
    .from("badges")
    .select("*");

  if (!allBadges) return awardedBadges;

  for (const condition of badgeConditions) {
    if (existingBadgeNames.has(condition.name)) continue;

    if (condition.check(stats)) {
      const badge = allBadges.find((b: any) => b.name === condition.name);
      if (badge) {
        await insforge.database
          .from("user_badges")
          .insert({ user_id: userId, badge_id: badge.id });
        awardedBadges.push(condition.name);
      }
    }
  }

  return awardedBadges;
}
