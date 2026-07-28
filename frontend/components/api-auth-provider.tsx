"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { api } from "@/lib/api";

export function ApiAuthProvider({ children }: { children: React.ReactNode }) {
  const { getToken, userId, isLoaded } = useAuth();

  useEffect(() => {
    if (isLoaded) {
      api.setAuth(
        async () => {
          try {
            return await getToken();
          } catch {
            return null;
          }
        },
        userId || undefined
      );
    }
  }, [getToken, userId, isLoaded]);

  return <>{children}</>;
}
