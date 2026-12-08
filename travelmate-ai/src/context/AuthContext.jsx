
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

async function syncProfile(currentUser) {
  const metadata = currentUser.user_metadata ?? {};

  const fullName =
    metadata.full_name ||
    metadata.name ||
    currentUser.email?.split("@")[0] ||
    "Traveler";

  const avatarUrl =
    metadata.avatar_url ||
    metadata.picture ||
    null;

  const { error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: currentUser.id,
        full_name: fullName,
        email: currentUser.email ?? null,
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

  if (error) {
    console.error("Profile sync error:", error.message);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initializeSession = async () => {
      const { data, error } =
        await supabase.auth.getSession();

      if (error) {
        console.error(
          "Session initialization error:",
          error.message
        );
      }

      if (mounted) {
        setUser(data?.session?.user ?? null);
        setLoading(false);
      }
    };

    initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      syncProfile(user);
    }
  }, [user]);

  // Existing Google authentication
  const signInWithGoogle = async () => {
    const { data, error } =
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/app`,
        },
      });

    if (error) throw error;

    return data;
  };

  // Email and password login
  const signInWithEmail = async (email, password) => {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) throw error;

    return data;
  };

  // New account registration
  const signUpWithEmail = async (email, password) => {
    const { data, error } =
      await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/app`,
        },
      });

    if (error) throw error;

    return data;
  };

  const logout = async () => {
    const { error } =
      await supabase.auth.signOut();

    if (error) throw error;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
