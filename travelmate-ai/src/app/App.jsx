
import { Routes, Route, Navigate } from 'react-router-dom';

import { AppProvider } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import ProfilePage from '../pages/ProfilePage';
import AppShell from '../components/AppShell';

import LandingPage from '../pages/LandingPage';
import SignInPage from '../pages/SignInPage';

import {
  Dashboard,
  ImageTranslator,
  VoiceTranslator,
  Chatbot,
  TouristGuide,
  HistoryPage,
  OfflineManager,
  EmergencyAssistant,
  SettingsPage
} from '../pages/AppPages';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading TravelMate...</div>;
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}

function NotFound() {
  return (
    <div className="empty-state">
      <h2>Page not found</h2>
      <p>The page you are looking for does not exist.</p>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/signin" element={<SignInPage />} />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="image" element={<ImageTranslator />} />
          <Route path="voice" element={<VoiceTranslator />} />
          <Route path="guide" element={<TouristGuide />} />
          <Route path="chat" element={<Chatbot />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="favorites" element={<HistoryPage favoritesOnly />} />
          <Route path="offline" element={<OfflineManager />} />
          <Route path="emergency" element={<EmergencyAssistant />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppProvider>
  );
}
