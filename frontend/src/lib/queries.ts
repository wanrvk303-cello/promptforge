import insforge from "./insforge";
import type { Post, User, Tag, Answer, Comment, ModelTag } from "@/types";

export async function getPosts(options: {
  contentType?: string;
  tag?: string;
  sortBy?: "newest" | "votes" | "unanswered" | "active";
  limit?: number;
  offset?: number;
} = {}) {
  const { contentType, tag, sortBy = "newest", limit = 20, offset = 0 } = options;

  let query = insforge.database
    .from("posts")
    .select("*")
    .eq("status", "published")
    .range(offset, offset + limit - 1);

  if (contentType) {
    query = query.eq("content_type", contentType);
  }

  if (sortBy === "newest") {
    query = query.order("created_at", { ascending: false });
  } else if (sortBy === "votes") {
    query = query.order("upvotes", { ascending: false });
  } else if (sortBy === "active") {
    query = query.order("updated_at", { ascending: false });
  } else if (sortBy === "unanswered") {
    query = query.eq("answer_count", 0).order("created_at", { ascending: false });
  }

  return query;
}

export async function getPostById(id: string) {
  return insforge.database
    .from("posts")
    .select("*")
    .eq("id", id)
    .single();
}

export async function getUserById(id: string) {
  return insforge.database
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();
}

export async function getUserByUsername(username: string) {
  return insforge.database
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();
}

export async function getTags(options: { limit?: number; offset?: number } = {}) {
  const { limit = 50, offset = 0 } = options;
  return insforge.database
    .from("tags")
    .select("*")
    .order("post_count", { ascending: false })
    .range(offset, offset + limit - 1);
}

export async function getTagByName(name: string) {
  return insforge.database
    .from("tags")
    .select("*")
    .eq("name", name)
    .single();
}

export async function getModelTags() {
  return insforge.database
    .from("model_tags")
    .select("*")
    .order("provider", { ascending: true });
}

export async function getAnswersByPostId(postId: string) {
  return insforge.database
    .from("answers")
    .select("*")
    .eq("post_id", postId)
    .order("is_accepted", { ascending: false })
    .order("upvotes", { ascending: false });
}

export async function getCommentsByPostId(postId: string) {
  return insforge.database
    .from("comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
}

export async function getUserVote(userId: string, postId?: string, answerId?: string) {
  let query = insforge.database
    .from("votes")
    .select("*")
    .eq("user_id", userId);

  if (postId) {
    query = query.eq("post_id", postId);
  }
  if (answerId) {
    query = query.eq("answer_id", answerId);
  }

  return query.single();
}

export async function getPostTags(postId: string) {
  return insforge.database
    .from("post_tags")
    .select("tags(*)")
    .eq("post_id", postId);
}

export async function getPostModelTags(postId: string) {
  return insforge.database
    .from("post_model_tags")
    .select("model_tags(*)")
    .eq("post_id", postId);
}

export async function searchPosts(query: string, options: {
  contentType?: string;
  tag?: string;
  sortBy?: string;
  limit?: number;
} = {}) {
  const { contentType, tag, sortBy = "newest", limit = 20 } = options;

  let dbQuery = insforge.database
    .from("posts")
    .select("*")
    .eq("status", "published")
    .or(`title.ilike.%${query}%,body.ilike.%${query}%`)
    .limit(limit);

  if (contentType) {
    dbQuery = dbQuery.eq("content_type", contentType);
  }

  if (sortBy === "newest") {
    dbQuery = dbQuery.order("created_at", { ascending: false });
  } else if (sortBy === "votes") {
    dbQuery = dbQuery.order("upvotes", { ascending: false });
  }

  return dbQuery;
}

export async function incrementViewCount(postId: string) {
  return insforge.database.rpc("increment_view_count", { post_id: postId });
}

export async function createPost(post: {
  title: string;
  body: string;
  content_type: string;
  author_id: string;
}) {
  return insforge.database
    .from("posts")
    .insert(post)
    .select()
    .single();
}

export async function createAnswer(answer: {
  post_id: string;
  author_id: string;
  body: string;
}) {
  return insforge.database
    .from("answers")
    .insert(answer)
    .select()
    .single();
}

export async function createComment(comment: {
  post_id: string;
  author_id: string;
  body: string;
}) {
  return insforge.database
    .from("comments")
    .insert(comment)
    .select()
    .single();
}

export async function vote(data: {
  user_id: string;
  post_id?: string;
  answer_id?: string;
  direction: "up" | "down";
}) {
  return insforge.database
    .from("votes")
    .upsert(data, { onConflict: "user_id,post_id,answer_id" })
    .select()
    .single();
}

export async function acceptAnswer(answerId: string, postId: string) {
  await insforge.database
    .from("answers")
    .update({ is_accepted: true })
    .eq("id", answerId);

  return insforge.database
    .from("posts")
    .update({ accepted_answer_id: answerId, is_resolved: true })
    .eq("id", postId);
}
