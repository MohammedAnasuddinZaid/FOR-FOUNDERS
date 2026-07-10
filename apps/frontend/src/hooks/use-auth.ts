"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useAuthStore } from "@/stores/auth-store";
import { useEffect } from "react";

export function useAuth() {
  const { data: session, status } = useSession();
  const { user, setUser, setLoading, logout: storeLogout } = useAuthStore();

  useEffect(() => {
    setLoading(status === "loading");
    if (session?.user) {
      setUser(session.user as never);
    } else if (status === "unauthenticated") {
      setUser(null);
    }
  }, [session, status, setUser, setLoading]);

  const login = async (email: string, password: string) => {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    return result;
  };

  const logout = async () => {
    storeLogout();
    await signOut({ redirect: true, callbackUrl: "/login" });
  };

  return {
    user,
    isAuthenticated: !!session?.user && status === "authenticated",
    isLoading: status === "loading",
    login,
    logout,
  };
}
