"use client";

import { useState } from "react";
import Link from "next/link";
import insforge from "@/lib/insforge";
import { resetPassword } from "@/lib/auth";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const { error } = await resetPassword(insforge, email);
      if (error) {
        setError(error.message || "Failed to send reset email");
      } else {
        setSuccess("Check your email for a password reset link");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
              <span className="text-white font-bold">PF</span>
            </div>
            <span className="text-xl font-bold text-dark-text">PromptForge</span>
          </Link>
          <h1 className="text-2xl font-bold text-dark-text">Reset your password</h1>
          <p className="text-dark-text-secondary mt-1">
            Enter your email and we&apos;ll send you a reset link
          </p>
        </div>

        <div className="surface rounded-xl border border-dark-border p-6">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-lg bg-success/10 text-success text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-text mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-dark-text-secondary mt-6">
          <Link href="/login" className="text-accent hover:text-accent-hover font-medium">
            Back to Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
