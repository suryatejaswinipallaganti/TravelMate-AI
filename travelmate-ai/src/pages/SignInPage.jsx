
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPinned } from "lucide-react";

import GoogleSignIn from "../components/GoogleSignIn";
import { useAuth } from "../context/AuthContext";

export default function SignInPage() {
  const {
    user,
    loading,
    signInWithEmail,
    signUpWithEmail,
  } = useAuth();

  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!loading && user) {
      navigate("/app", { replace: true });
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    try {
      setSubmitting(true);

      if (isSignUp) {
        const data = await signUpWithEmail(
          email.trim(),
          password
        );

        if (data.session) {
          navigate("/app", { replace: true });
        } else {
          setSuccess(
            "Account created! Please check your email to verify your account."
          );
        }
      } else {
        await signInWithEmail(email.trim(), password);
        navigate("/app", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setIsSignUp((current) => !current);
    setError("");
    setSuccess("");
  };

  return (
    <div className="auth-page">
      <header className="auth-topbar">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-mark">
            <MapPinned size={19} />
          </span>
          <span>travelmate</span>
        </Link>

        <div className="auth-topbar-right">
          <span>
            {isSignUp
              ? "Already have an account?"
              : "Don't have an account?"}
          </span>

          <button
            type="button"
            className="auth-switch-link"
            onClick={switchMode}
          >
            {isSignUp ? "Log in" : "Sign up"}
          </button>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-left">
          <div className="auth-content">
            <div className="auth-eyebrow">
              <span />
              WELCOME TO TRAVELMATE
            </div>

            <h1 className="auth-heading">
              {isSignUp ? (
                <>Create your <em>account.</em></>
              ) : (
                <>Log in</>
              )}
            </h1>

            <p className="auth-description">
              {isSignUp
                ? "Join TravelMate and make every journey easier."
                : "Welcome back. Enter your details to continue."}
            </p>

            {!loading && !user && (
              <>
                <form
                  className="auth-form"
                  onSubmit={handleSubmit}
                >
                  <label htmlFor="auth-email">
                    Email address
                  </label>

                  <input
                    id="auth-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />

                  <label htmlFor="auth-password">
                    Password
                  </label>

                  <input
                    id="auth-password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      isSignUp ? "new-password" : "current-password"
                    }
                    required
                  />

                  {error && (
                    <p className="auth-error" role="alert">
                      {error}
                    </p>
                  )}

                  {success && (
                    <p className="auth-success" role="status">
                      {success}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="auth-submit-button"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Please wait..."
                      : isSignUp
                        ? "Create account"
                        : "Log in"}
                  </button>
                </form>

                <div className="auth-divider">
                  <span />
                  <small>OR CONTINUE WITH</small>
                  <span />
                </div>

                <div className="auth-google">
                  <GoogleSignIn />
                </div>
              </>
            )}

            {loading && (
              <p className="auth-loading">
                Checking your account...
              </p>
            )}

            <p className="auth-legal">
              By continuing, you agree to TravelMate's Terms
              of Service and Privacy Policy.
            </p>
          </div>
        </section>

        <aside
          className="auth-visual"
          aria-label="TravelMate travel experience"
        >
          <div className="auth-story-card">
            <div className="auth-story-eyebrow">
              YOUR JOURNEY, MADE EASIER
            </div>

            <h2>Explore more. Worry less.</h2>

            <div className="auth-feature-list">
              <p>01 — Translate signs and menus instantly</p>
              <p>02 — Discover places with your AI guide</p>
              <p>03 — Travel confidently across languages</p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
