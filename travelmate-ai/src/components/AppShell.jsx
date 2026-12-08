
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  Compass, Image, Mic2, MessageCircle, Clock3, Heart,
  Languages, ShieldAlert, Settings, Menu, X, MapPinned,
  Plane, ChevronDown, LogOut, UserRound
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const groups = [
  {
    label: "TRAVEL",
    items: [
      ["Overview", "/app", Compass],
      ["Image translation", "/app/image", Image],
      ["Voice translation", "/app/voice", Mic2],
      ["Tourist guide", "/app/guide", MapPinned],
      ["AI travel assistant", "/app/chat", MessageCircle]
    ]
  },
  {
    label: "SAVED",
    items: [
      ["History", "/app/history", Clock3],
      ["Favorites", "/app/favorites", Heart],
      ["Offline languages", "/app/offline", Languages]
    ]
  },
  {
    label: "HELP",
    items: [
      ["Emergency phrases", "/app/emergency", ShieldAlert],
      ["Settings", "/app/settings", Settings]
    ]
  }
];

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const name =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Traveler";

  const avatar =
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture;

  const handleLogout = async () => {
    try {
      setSigningOut(true);
      setError("");

      await logout();

      setProfileOpen(false);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="app-shell">

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-mark">
            <MapPinned size={19} />
          </span>
          <span>travelmate</span>
        </Link>

        <div className="side-caption">YOUR TRAVEL DESK</div>

        {groups.map(group => (
          <div className="nav-group" key={group.label}>
            <div className="nav-label">{group.label}</div>

            {group.items.map(([name, path, Icon]) => (
              <NavLink
                end={path === "/app"}
                onClick={() => setOpen(false)}
                to={path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
                key={path}
              >
                <Icon size={17} />
                <span>{name}</span>
              </NavLink>
            ))}
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="offline-note">
            <span className="status-dot" />
            Ready for your next journey
            <small>Some tools require internet</small>
          </div>

          <Link to="/" className="back-home">
            ← Back to website
          </Link>
        </div>
      </aside>

      {open && (
        <button
          className="mobile-scrim"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="app-main">

        <header className="app-topbar">

          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X /> : <Menu />}
          </button>

          <div className="breadcrumb">
            TRAVELMATE <span>/</span> YOUR WORKSPACE
          </div>

          <div className="topbar-right">
            <span className="topbar-location">
              <Plane size={15} /> Travel mode
            </span>

            <div className="profile-container">

              <button
                className="profile-trigger"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Profile"
                    className="profile-avatar"
                  />
                ) : (
                  <span className="avatar">
                    {name.charAt(0).toUpperCase()}
                  </span>
                )}

                <span className="profile-name">{name}</span>
                <ChevronDown size={16} />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">

                  <div className="profile-info">
                    <strong>{name}</strong>
                    <small>{user?.email}</small>
                  </div>

                  <div className="profile-divider" />

<Link
  to="/app/profile"
  className="profile-menu-item"
  onClick={() => setProfileOpen(false)}
>
  <UserRound size={17} />
  My Profile
</Link>

<Link
  to="/app/settings"
  className="profile-menu-item"
  onClick={() => setProfileOpen(false)}
>
  <Settings size={17} />
  Preferences
</Link>

                  <button
                    className="profile-menu-item logout-item"
                    onClick={handleLogout}
                    disabled={signingOut}
                  >
                    <LogOut size={17} />
                    {signingOut ? "Signing out..." : "Sign out"}
                  </button>

                  {error && (
                    <p className="logout-error">{error}</p>
                  )}

                </div>
              )}

            </div>
          </div>

        </header>

        <div className="page-wrap">
          <Outlet />
        </div>

      </main>
    </div>
  );
}
