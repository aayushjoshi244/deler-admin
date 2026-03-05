import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "firebase/auth";
import type { User } from "firebase/auth";
import { auth } from "../firebase/firebase";
import { isActiveAdmin } from "../services/adminService";

type AuthState = {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const Ctx = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let alive = true;
    let req = 0;

    const unsub = onAuthStateChanged(auth, async (u) => {
      const myReq = ++req;

      setLoading(true);
      setUser(u);
      setIsAdmin(false);

      if (u) {
        try {
          const ok = await isActiveAdmin(u.uid);

          // ✅ ignore late responses
          if (!alive || myReq !== req) return;

          setIsAdmin(ok);
        } catch {
          if (!alive || myReq !== req) return;
          setIsAdmin(false);
        }
      }

      if (!alive || myReq !== req) return;
      setLoading(false);
    });

    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const value = useMemo<AuthState>(() => {
    return {
      user,
      loading,
      isAdmin,

      login: async (email, password) => {
        const cleanEmail = email.trim().toLowerCase();
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      },

      logout: async () => {
        await signOut(auth);
      },

      resetPassword: async (email) => {
        const clean = email.trim().toLowerCase();
        if (!clean) throw new Error("Please enter your email first.");
        await sendPasswordResetEmail(auth, clean);
      },
    };
  }, [user, loading, isAdmin]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
