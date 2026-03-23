import React from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./layout/AppLayout";

import Dashboard from "./pages/Dashboard";
import Billing from "./pages/Billing";
import Customers from "./pages/Customers";
import Products from "./pages/Products";
import Reports from "./pages/Reports";
import RecycleBin from "./pages/RecycleBin";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import Login from "./pages/Login";
import InvoicePreview from "./pages/InvoicePreview";
import InvoicesPage from "./pages/InvoicesPage";
import Activation from "./pages/Activation";



import { AuthProvider, useAuth } from "./context/AuthContext";
import CustomerDetail from "./pages/CustomerDetail";
import { useState } from "react";
import { useEffect } from "react";

/* 🔐 Protected Route Wrapper */
const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // role check (admin-only pages)
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  const [isActivated, setIsActivated] = useState(null); 

  useEffect(() => {
    // Backend se check karo ki kya software activated hai
    window.api.getSettings().then(res => {
      if(res && res.is_activated) setIsActivated(true);
      else setIsActivated(false);
    });
  }, []);

  if (isActivated === null) return <div>Loading...</div>;

  if (!isActivated) {
    return <Activation onActivated={() => setIsActivated(true)} />;
  }

  return (
    
    <Routes>
      {/* 🔓 Public */}
      <Route path="/login" element={<Login />} />

      {/* 🔐 Protected App */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/billing" element={<Billing />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/customers/:id" element={<CustomerDetail />} />
                <Route path="/products" element={<Products />} />
                <Route path="/invoice/:id" element={<InvoicePreview />} />
                <Route path="/invoices" element={<InvoicesPage />} />



                {/* 🔑 ADMIN ONLY */}
                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute role="admin">
                      <Reports />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/recyclebin"
                  element={
                    <ProtectedRoute role="admin">
                      <RecycleBin />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute role="admin">
                      <Settings />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings/users"
                  element={
                    <ProtectedRoute role="admin">
                      <Users />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;

