
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { UserRound, Mail, Languages, ShieldCheck, RefreshCw } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const { data, error: profileError } = await supabase
      .from("profiles")
      .select("full_name, email, avatar_url, preferred_language")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Profile loading error:", profileError.message);
      setError("Unable to load your profile. Please try again.");
    } else {
      setProfile(data);
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const name =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    "Traveler";

  const email = profile?.email || user?.email || "Not available";

  const avatar =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture;

  const language = profile?.preferred_language || "Not selected";

  const details = [
    { label: "Full name", value: name, icon: UserRound },
    { label: "Email address", value: email, icon: Mail },
    { label: "Preferred language", value: language, icon: Languages },
    { label: "Account provider", value: "Google", icon: ShieldCheck },
  ];

  if (loading) {
    return (
      <main className="profile-page" aria-busy="true">
        <div className="profile-breadcrumb">
          TRAVELMATE <span>/</span> YOUR WORKSPACE
        </div>
        <header className="profile-page-header">
          <h1>My Profile</h1>
          <p>View your TravelMate account information.</p>
        </header>
        <section className="profile-card profile-loading">
          <div className="profile-skeleton-avatar" />
          <div className="profile-skeleton-line" />
          <div className="profile-skeleton-line short" />
          <div className="profile-skeleton-details">
            <div /><div /><div /><div />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-breadcrumb">
        TRAVELMATE <span>/</span> YOUR WORKSPACE
      </div>

      <header className="profile-page-header">
        <h1>My Profile</h1>
        <p>View your TravelMate account information.</p>
      </header>

      {error && (
        <div className="profile-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={loadProfile}>
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      <section className="profile-card" aria-labelledby="profile-name">
        <div className="profile-identity">
          {avatar ? (
            <img
              className="profile-avatar-large"
              src={avatar}
              alt={`${name}'s profile`}
              referrerPolicy="no-referrer"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="profile-avatar-large profile-avatar-initial">
              {name.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="profile-identity-info">
            <span className="profile-eyebrow">TRAVELMATE ACCOUNT</span>
            <h2 id="profile-name">{name}</h2>
            <p>{email}</p>
            <span className="profile-account-badge">
              <ShieldCheck size={14} />
              Google account
            </span>
          </div>
        </div>

        <div className="profile-card-divider" />

        <div className="profile-details-heading">
          <div>
            <h3>Account information</h3>
            <p>Your personal TravelMate account details.</p>
          </div>
        </div>

        <dl className="profile-details-list">
          {details.map(({ label, value, icon: Icon }) => (
            <div className="profile-detail-row" key={label}>
              <dt>
                <span className="profile-detail-icon">
                  <Icon size={17} />
                </span>
                {label}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="profile-footer-note">
        Your account information is securely managed by TravelMate.
      </p>
    </main>
  );
}
