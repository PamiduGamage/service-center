import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Vehicles from './pages/Vehicles';
import Bookings from './pages/Bookings';
import JobCards from './pages/JobCards';
import Inventory from './pages/Inventory';
import Invoices from './pages/Invoices';
import Reports from './pages/Reports';
import Technicians from './pages/Technicians';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import Login from './pages/Login';
import LandingPage from './customer/pages/LandingPage';
import CustomerProfile from './customer/pages/CustomerProfile';
import CustomerBooking from './customer/pages/CustomerBooking';
import CustomerRegister from './customer/pages/CustomerRegister';
import './styles/main.css';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuToggle = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="app-root">
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />
      <div className="main-content">
        <Navbar onMenuToggle={handleMenuToggle} basePath="/admin" />
        <div className="container">
          <Routes>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="customers" element={<Customers />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="job-cards" element={<JobCards />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="reports" element={<Reports />} />
            <Route path="technicians" element={<Technicians />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/customer/register" element={<CustomerRegister />} />
          <Route
            path="/customer/login"
            element={
              <Login
                afterLoginRedirect="/customer/profile"
                title="Customer Login"
                subtitle="Access your service bookings, email confirmations, and profile"
                secondaryPrompt="Don't have an account?"
                secondaryLinkText="Register here"
                secondaryLinkTo="/customer/register"
              />
            }
          />
          <Route
            path="/customer/profile"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']} fallback="/customer/login">
                <CustomerProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/book"
            element={
              <ProtectedRoute allowedRoles={['CUSTOMER']} fallback="/customer/login">
                <CustomerBooking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/login"
            element={
              <Login
                afterLoginRedirect="/admin/dashboard"
                title="Admin Sign In"
                subtitle="Manage bookings, inventory, invoices, and technicians"
              />
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute
                allowedRoles={['ADMIN', 'SERVICE_ADVISOR', 'TECHNICIAN']}
                fallback="/admin/login"
              >
                <AdminLayout />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
