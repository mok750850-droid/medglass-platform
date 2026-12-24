"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthContextValue {
  user: User | null;
  fullName: string;
  email: string;
  initials: string;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function computeInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "MG";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [fullName, setFullName] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const hydrateUserMeta = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !isSupabaseConfigured()) {
      setUser(null);
      setFullName("");
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    setUser(currentUser);
    const fallbackName =
      typeof currentUser.user_metadata?.full_name === "string" &&
      currentUser.user_metadata.full_name.trim()
        ? currentUser.user_metadata.full_name.trim()
        : (currentUser.email?.split("@")[0] ?? "Student");

    setFullName(fallbackName);

    try {
      const supabase = createSupabaseBrowserClient();
      const [profileRes, adminRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", currentUser.id)
          .maybeSingle(),
        supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", currentUser.id)
          .maybeSingle(),
      ]);

      if (profileRes.data?.full_name?.trim()) {
        setFullName(profileRes.data.full_name.trim());
      }
      setIsAdmin(Boolean(adminRes.data));
    } catch {
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user: activeUser },
      } = await supabase.auth.getUser();
      await hydrateUserMeta(activeUser ?? null);
    } catch {
      await hydrateUserMeta(null);
    }
  }, [hydrateUserMeta]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    void refreshAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void hydrateUserMeta(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [hydrateUserMeta, refreshAuth]);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUser(null);
    setFullName("");
    setIsAdmin(false);
  }, []);

  const email = user?.email ?? "";
  const initials = useMemo(
    () => computeInitials(fullName, email),
    [fullName, email]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      fullName,
      email,
      initials,
      isAdmin,
      loading,
      signOut,
      refreshAuth,
    }),
    [user, fullName, email, initials, isAdmin, loading, signOut, refreshAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
