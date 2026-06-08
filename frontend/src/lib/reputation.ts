import insforge from "./insforge";

export const REPUTATION_VALUES = {
  POST_UPVOTE_RECEIVED: 10,
  ANSWER_UPVOTE_RECEIVED: 15,
  ANSWER_ACCEPTED: 25,
  POST_UPVOTE_GIVEN: 1,
  ANSWER_UPVOTE_GIVEN: 1,
  POST_DOWNVOTE_RECEIVED: -2,
  ANSWER_DOWNVOTE_RECEIVED: -2,
} as const;

export const REPUTATION_GATES = {
  CREATE_POSTS: 0,
  VOTE: 0,
  CREATE_TAGS: 50,
  EDIT_OWN_POSTS: 100,
  DOWNVOTE_OTHERS: 250,
  EDIT_ANY_POST: 500,
  MODERATOR_TOOLS: 1000,
} as const;

export async function calculateReputation(userId: string): Promise<number> {
  let totalRep = 0;

  const { data: posts } = await insforge.database
    .from("posts")
    .select("upvotes, downvotes")
    .eq("author_id", userId);

  if (posts) {
    for (const post of posts) {
      totalRep += post.upvotes * REPUTATION_VALUES.POST_UPVOTE_RECEIVED;
      totalRep += post.downvotes * REPUTATION_VALUES.POST_DOWNVOTE_RECEIVED;
    }
  }

  const { data: answers } = await insforge.database
    .from("answers")
    .select("upvotes, downvotes, is_accepted")
    .eq("author_id", userId);

  if (answers) {
    for (const answer of answers) {
      totalRep += answer.upvotes * REPUTATION_VALUES.ANSWER_UPVOTE_RECEIVED;
      totalRep += answer.downvotes * REPUTATION_VALUES.ANSWER_DOWNVOTE_RECEIVED;
      if (answer.is_accepted) {
        totalRep += REPUTATION_VALUES.ANSWER_ACCEPTED;
      }
    }
  }

  const { data: votes } = await insforge.database
    .from("votes")
    .select("direction")
    .eq("user_id", userId);

  if (votes) {
    for (const vote of votes) {
      if (vote.direction === "up") {
        totalRep += REPUTATION_VALUES.POST_UPVOTE_GIVEN;
      }
    }
  }

  return Math.max(0, totalRep);
}

export async function updateReputation(userId: string): Promise<void> {
  const reputation = await calculateReputation(userId);
  await insforge.database
    .from("profiles")
    .update({ reputation })
    .eq("id", userId);
}

export function hasPermission(userReputation: number, permission: keyof typeof REPUTATION_GATES): boolean {
  return userReputation >= REPUTATION_GATES[permission];
}
