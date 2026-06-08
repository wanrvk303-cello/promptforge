"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SearchBar } from "@/components/search/SearchBar";

interface HeaderProps {
  title: string;
  action?: {
    label: string;
    href: string;
  };
}

export function Header({ title, action }: HeaderProps) {
  return (
    <header className="flex items-center justify-between mb-6">
      <h1 className="text-2xl font-bold text-dark-text">{title}</h1>
      <div className="flex items-center gap-4">
        <SearchBar />
        {action && (
          <Link href={action.href}>
            <Button>{action.label}</Button>
          </Link>
        )}
      </div>
    </header>
  );
}
