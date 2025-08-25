import React, { useState, useEffect } from 'react';
import { Routes, Route, BrowserRouter as Router, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import CitizenDashboard from './pages/CitizenDashboard';
import AuthorityDashboard from './pages/AuthorityDashboard';
import ProfessionalDashboard from './pages/ProfessionalDashboard';
import ReportIssue from './pages/ReportIssue';
import ProjectBoard from './pages/ProjectBoard';
import { UserProvider } from './context/UserContext';
import { NotificationProvider } from './context/NotificationContext';
import { LocationProvider } from './components/RealtimeLocation';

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
    <UserProvider>
      <NotificationProvider>
        <LocationProvider>
          <Router>
            <div className="App">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
                <Route path="/authority-dashboard" element={<AuthorityDashboard />} />
                <Route path="/professional-dashboard" element={<ProfessionalDashboard />} />
                <Route path="/report-issue" element={<ReportIssue />} />
                <Route path="/project-board" element={<ProjectBoard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </Router>
        </LocationProvider>
      </NotificationProvider>
    </UserProvider>
  );
}

export default App;