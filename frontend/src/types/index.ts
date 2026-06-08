export interface User {
  id: string;
  email: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  reputation: number;
  role: "user" | "moderator" | "admin";
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  title: string;
  body: string;
  content_type: "question" | "discussion" | "tutorial" | "showcase";
  status: "published" | "draft" | "archived" | "removed";
  upvotes: number;
  downvotes: number;
  answer_count: number;
  view_count: number;
  accepted_answer_id: string | null;
  created_at: string;
  updated_at: string;
  author?: User;
  tags?: Tag[];
  model_tags?: ModelTag[];
}

export interface Answer {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  is_accepted: boolean;
  upvotes: number;
  downvotes: number;
  created_at: string;
  updated_at: string;
  author?: User;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  body: string;
  created_at: string;
  updated_at: string;
  author?: User;
}

export interface Tag {
  id: string;
  name: string;
  description: string | null;
  post_count: number;
  created_by_admin: boolean;
  created_at: string;
}

export interface ModelTag {
  id: string;
  name: string;
  provider: string;
  created_at: string;
}

export interface Vote {
  id: string;
  user_id: string;
  post_id: string | null;
  answer_id: string | null;
  direction: "up" | "down";
  created_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  threshold: number;
  created_at: string;
}

export interface UserBadge {
  user_id: string;
  badge_id: string;
  earned_at: string;
  badge?: Badge;
}

export interface ImageUpload {
  id: string;
  user_id: string;
  post_id: string | null;
  file_key: string;
  file_url: string;
  file_size: number;
  created_at: string;
}

export interface PostEdit {
  id: string;
  post_id: string;
  editor_id: string;
  old_body: string;
  new_body: string;
  edited_at: string;
  editor?: User;
}

export type ContentType = "question" | "discussion" | "tutorial" | "showcase";
export type SortOption = "newest" | "votes" | "unanswered" | "active";
export type PostStatus = "published" | "draft" | "archived" | "removed";
