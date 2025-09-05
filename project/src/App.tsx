import React, { useState, useEffect } from 'react';
import { Routes, Route, BrowserRouter as Router, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import CitizenDashboard from './pages/CitizenDashboard';
import AuthorityDashboard from './pages/AuthorityDashboard';
import ProfessionalDashboard from './pages/ProfessionalDashboard';
import ReportIssue from './pages/ReportIssue';
import ProjectBoard from './pages/ProjectBoard';
import Settings from './pages/Settings';
import MyReports from './pages/MyReports';
import Messages from './pages/Messages';
import Features from './pages/Features';
import { UserProvider } from './contexts/UserContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { LocationProvider } from './components/RealtimeLocation';
import LocationPrompt from './components/LocationPrompt';
import { AuthProvider } from './contexts/authContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial app loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent mx-auto mb-4"></div>
          <h2 className="text-white text-xl font-semibold">Loading CityConnect...</h2>
        </div>
      </div>
    );
  }

  return (
    <AuthProvider>
      <UserProvider>
        <NotificationProvider>
          <LocationProvider>
            <Router>
              <div className="App">
                <LocationPrompt />
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<Login />} />
                                    <Route path="/home" element={<Navigate to="/citizen-dashboard" replace />} />
                  <Route path="/citizen-dashboard" element={<ProtectedRoute><CitizenDashboard /></ProtectedRoute>} />
                  <Route path="/authority-dashboard" element={<ProtectedRoute><AuthorityDashboard /></ProtectedRoute>} />
                  <Route path="/professional-dashboard" element={<ProtectedRoute><ProfessionalDashboard /></ProtectedRoute>} />
                  <Route path="/report-issue" element={<ReportIssue />} />
                  <Route path="/project-board" element={<ProjectBoard />} />
                  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                  <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />
                  <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
                  <Route path="/features" element={<Features />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </Router>
          </LocationProvider>
        </NotificationProvider>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;