"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import { useAuth } from "@/components/layout/AuthProvider";
import { Loader } from "@/components/ui/States";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { loading, user } = useAuth();
  const router = useRouter();

  // ako je sesija istekla u medjuvremenu, vracamo korisnika na prijavu
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        {loading || !user ? <Loader /> : children}
      </main>
    </div>
  );
}
