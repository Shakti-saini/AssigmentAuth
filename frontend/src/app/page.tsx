"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthService } from "@/lib/auth";
import LoginPage from "@/components/auth/LoginPage";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (AuthService.isLoggedIn()) {
      router.replace("/chat");
    }
  }, [router]);

  return <LoginPage />;
}
