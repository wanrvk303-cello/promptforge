import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signupSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-z0-9-]+$/, "Username must be lowercase alphanumeric with hyphens"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const postSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters").max(200, "Title must be at most 200 characters"),
  body: z.string().min(30, "Body must be at least 30 characters").max(50000, "Body must be at most 50,000 characters"),
  content_type: z.enum(["question", "discussion", "tutorial", "showcase"]),
  tags: z.array(z.string()).min(1, "At least one tag required").max(5, "At most 5 tags"),
  model_tags: z.array(z.string()).optional(),
});

export const answerSchema = z.object({
  body: z.string().min(10, "Answer must be at least 10 characters").max(50000, "Answer must be at most 50,000 characters"),
});

export const commentSchema = z.object({
  body: z.string().min(1, "Comment cannot be empty").max(5000, "Comment must be at most 5,000 characters"),
});

export const profileSchema = z.object({
  display_name: z.string().min(1, "Display name is required").max(50, "Display name must be at most 50 characters"),
  bio: z.string().max(500, "Bio must be at most 500 characters").optional(),
  avatar_url: z.string().url("Invalid URL").optional().or(z.literal("")),
});

export const tagSchema = z.object({
  name: z.string().min(2, "Tag name must be at least 2 characters").max(30, "Tag name must be at most 30 characters"),
  description: z.string().max(200, "Description must be at most 200 characters").optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type PostInput = z.infer<typeof postSchema>;
export type AnswerInput = z.infer<typeof answerSchema>;
export type CommentInput = z.infer<typeof commentSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type TagInput = z.infer<typeof tagSchema>;
