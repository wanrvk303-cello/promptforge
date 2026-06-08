"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import insforge from "@/lib/insforge";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleAuth = async () => {
      const { data: { session } } = await insforge.auth.refreshSession();

      if (session) {
        router.push("/");
      } else {
        router.push("/login?error=auth_failed");
      }
    };

    handleAuth();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 mx-auto mb-4 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-dark-text-secondary">Completing sign in...</p>
      </div>
    </div>
  );
}
