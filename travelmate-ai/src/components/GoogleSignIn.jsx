
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function GoogleSignIn() {
  const { user, loading, signInWithGoogle, logout } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSignIn = async () => {
    try {
      setError("");
      setSubmitting(true);
      await signInWithGoogle();
    } catch (err) {
      setError(err.message || "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      setError("");
      await logout();
    } catch (err) {
      setError(err.message || "Sign-out failed.");
    }
  };

  if (loading) {
    return <p className="auth-loading">Checking login...</p>;
  }

  return (
    <div className="auth-google-inner">
      {user ? (
        <div className="auth-user">
          <p>
            Welcome,{" "}
            {user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              user.email}
          </p>

          <button
            type="button"
            className="auth-signout-button"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="auth-google-button"
          onClick={handleSignIn}
          disabled={submitting}
        >
          <svg
            className="auth-google-icon"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.76 5.76 0 0 1-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.99 7.28-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84C3.96 20.53 7.7 23 12 23Z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.1a7.2 7.2 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z"
            />
            <path
              fill="#EA4335"
              d="M12 5.27c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.96 3.47 2.15 7.06l3.69 2.84c.87-2.6 3.3-4.63 6.16-4.63Z"
            />
          </svg>

          <span>
            {submitting ? "Connecting..." : "Continue with Google"}
          </span>
        </button>
      )}

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
