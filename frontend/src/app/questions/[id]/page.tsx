"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VoteButton } from "@/components/ui/VoteButton";
import { Tag } from "@/components/ui/Tag";
import { Avatar } from "@/components/ui/Avatar";
import { AnswerList } from "@/components/answers/AnswerList";
import { AnswerForm } from "@/components/answers/AnswerForm";
import { CommentSection } from "@/components/comments/CommentSection";
import { formatRelativeTime } from "@/lib/utils";
import insforge from "@/lib/insforge";
import type { Post, User, Answer, Tag as TagType, ModelTag } from "@/types";

export default function QuestionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [post, setPost] = useState<Post | null>(null);
  const [author, setAuthor] = useState<User | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [answerAuthors, setAnswerAuthors] = useState<Record<string, User>>({});
  const [tags, setTags] = useState<TagType[]>([]);
  const [modelTags, setModelTags] = useState<ModelTag[]>([]);
  const [userVote, setUserVote] = useState<-1 | 0 | 1>(0);
  const [answerVotes, setAnswerVotes] = useState<Record<string, -1 | 0 | 1>>({});
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    getCurrentUser();
  }, [id]);

  async function getCurrentUser() {
    const { data: { user } } = await insforge.auth.getCurrentUser();
    if (user) {
      setCurrentUserId(user.id);
      fetchUserVotes(user.id);
    }
  }

  async function fetchPost() {
    try {
      const { data: postData } = await insforge.database
        .from("posts")
        .select("*")
        .eq("id", id)
        .single();

      if (postData) {
        setPost(postData);

        const { data: authorData } = await insforge.database
          .from("profiles")
          .select("*")
          .eq("id", postData.author_id)
          .single();

        if (authorData) setAuthor(authorData);

        await insforge.database.rpc("increment_view_count", { post_id: id });

        const { data: tagsData } = await insforge.database
          .from("post_tags")
          .select("tags(*)")
          .eq("post_id", id);

        if (tagsData) {
          setTags(tagsData.map((t: any) => t.tags).filter(Boolean));
        }

        const { data: modelsData } = await insforge.database
          .from("post_model_tags")
          .select("model_tags(*)")
          .eq("post_id", id);

        if (modelsData) {
          setModelTags(modelsData.map((m: any) => m.model_tags).filter(Boolean));
        }

        fetchAnswers();
      }
    } catch (err) {
      console.error("Failed to fetch post:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchAnswers() {
    const { data: answersData } = await insforge.database
      .from("answers")
      .select("*")
      .eq("post_id", id)
      .order("is_accepted", { ascending: false })
      .order("upvotes", { ascending: false });

    if (answersData) {
      setAnswers(answersData);

      const authorIds = [...new Set(answersData.map((a) => a.author_id))];
      if (authorIds.length > 0) {
        const { data: authorsData } = await insforge.database
          .from("profiles")
          .select("*")
          .in("id", authorIds);

        if (authorsData) {
          const authorsMap = authorsData.reduce((acc, author) => {
            acc[author.id] = author;
            return acc;
          }, {} as Record<string, User>);
          setAnswerAuthors(authorsMap);
        }
      }
    }
  }

  async function fetchUserVotes(userId: string) {
    const { data: postVote } = await insforge.database
      .from("votes")
      .select("direction")
      .eq("user_id", userId)
      .eq("post_id", id)
      .single();

    if (postVote) {
      setUserVote(postVote.direction === "up" ? 1 : -1);
    }

    const { data: answerVotesData } = await insforge.database
      .from("votes")
      .select("answer_id, direction")
      .eq("user_id", userId)
      .in("answer_id", answers.map((a) => a.id));

    if (answerVotesData) {
      const votesMap = answerVotesData.reduce((acc, vote) => {
        acc[vote.answer_id] = vote.direction === "up" ? 1 : -1;
        return acc;
      }, {} as Record<string, -1 | 0 | 1>);
      setAnswerVotes(votesMap);
    }
  }

  async function handleVote(targetId: string, value: -1 | 0 | 1, type: "post" | "answer") {
    if (!currentUserId) {
      return;
    }

    try {
      if (value === 0) {
        await insforge.database
          .from("votes")
          .delete()
          .eq("user_id", currentUserId)
          .eq(type === "post" ? "post_id" : "answer_id", targetId);
      } else {
        await insforge.database
          .from("votes")
          .upsert({
            user_id: currentUserId,
            [type === "post" ? "post_id" : "answer_id"]: targetId,
            direction: value === 1 ? "up" : "down",
          }, { onConflict: "user_id,post_id,answer_id" });
      }

      if (type === "post") {
        setUserVote(value);
        fetchPost();
      } else {
        setAnswerVotes((prev) => ({ ...prev, [targetId]: value }));
        fetchAnswers();
      }
    } catch (err) {
      console.error("Failed to vote:", err);
    }
  }

  async function handleAcceptAnswer(answerId: string) {
    if (!currentUserId || currentUserId !== post?.author_id) return;

    try {
      await insforge.database
        .from("answers")
        .update({ is_accepted: true })
        .eq("id", answerId);

      await insforge.database
        .from("posts")
        .update({ accepted_answer_id: answerId, is_resolved: true })
        .eq("id", id);

      fetchPost();
      fetchAnswers();
    } catch (err) {
      console.error("Failed to accept answer:", err);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-3/4 bg-dark-surface-2 rounded" />
          <div className="h-4 w-1/2 bg-dark-surface-2 rounded" />
          <div className="h-32 bg-dark-surface-2 rounded" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-4xl text-center py-12">
        <h2 className="text-xl font-semibold text-dark-text mb-2">Post not found</h2>
        <p className="text-dark-text-secondary">This post may have been removed or doesn&apos;t exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <div className="flex items-start gap-4">
          <VoteButton
            upvotes={post.upvotes}
            downvotes={post.downvotes}
            userVote={userVote}
            onVote={(value) => handleVote(post.id, value, "post")}
          />

          <div className="flex-1">
            <div className="flex items-start gap-2 mb-2">
              <h1 className="text-xl font-bold text-dark-text">
                {post.title}
              </h1>
              {post.upvotes - post.downvotes > 30 && (
                <Badge variant="accent" className="shrink-0">Popular</Badge>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-dark-text-muted mb-4">
              <span>Asked {formatRelativeTime(post.created_at)}</span>
              <span>{post.view_count} views</span>
              <div className="flex items-center gap-1.5">
                <Avatar src={author?.avatar_url} fallback={author?.display_name || author?.username || "?"} size="sm" />
                <span>{author?.display_name || author?.username || "Unknown"}</span>
                {author?.reputation && author.reputation > 0 && (
                  <span className="text-accent">({author.reputation} rep)</span>
                )}
              </div>
            </div>

            <div className="prose prose-invert max-w-none mb-4">
              <p className="text-dark-text-secondary whitespace-pre-wrap">
                {post.body}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {tags.map((tag) => (
                <Tag key={tag.id}>{tag.name}</Tag>
              ))}
              {modelTags.map((model) => (
                <Badge key={model.id} variant="info" className="text-[10px]">
                  {model.name}
                </Badge>
              ))}
            </div>

            {currentUserId === post.author_id && (
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/questions/${post.id}/edit`}
                  className="text-xs text-dark-text-muted hover:text-accent transition-colors"
                >
                  Edit
                </Link>
              </div>
            )}

            <CommentSection postId={post.id} />
          </div>
        </div>
      </div>

      <div className="border-t border-dark-border pt-6 mb-8">
        <h2 className="text-lg font-semibold text-dark-text mb-4">
          {answers.length} {answers.length === 1 ? "Answer" : "Answers"}
        </h2>

        <AnswerList
          answers={answers}
          authors={answerAuthors}
          onVote={(answerId, value) => handleVote(answerId, value, "answer")}
          userVotes={answerVotes}
          acceptedAnswerId={post.accepted_answer_id}
          onAccept={handleAcceptAnswer}
          currentUserId={currentUserId || undefined}
          postAuthorId={post.author_id}
        />
      </div>

      <AnswerForm postId={post.id} onAnswerSubmitted={fetchAnswers} />
    </div>
  );
}