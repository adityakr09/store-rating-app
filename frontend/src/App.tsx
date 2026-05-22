import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Shared
import ChangePassword from './pages/ChangePassword';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminStores from './pages/admin/AdminStores';
import AddUser from './pages/admin/AddUser';
import AddStore from './pages/admin/AddStore';

// Normal user
import UserStores from './pages/user/UserStores';

// Store owner
import OwnerDashboard from './pages/owner/OwnerDashboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e1e28',
              color: '#e8e8f0',
              border: '1px solid #2a2a38',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: 14,
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Shared */}
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />

          {/* Admin routes */}
          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}
          />
          <Route
            path="/admin/users"
            element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>}
          />
          <Route
            path="/admin/stores"
            element={<ProtectedRoute roles={['admin']}><AdminStores /></ProtectedRoute>}
          />
          <Route
            path="/admin/add-user"
            element={<ProtectedRoute roles={['admin']}><AddUser /></ProtectedRoute>}
          />
          <Route
            path="/admin/add-store"
            element={<ProtectedRoute roles={['admin']}><AddStore /></ProtectedRoute>}
          />

          {/* Normal user */}
          <Route
            path="/stores"
            element={<ProtectedRoute roles={['normal']}><UserStores /></ProtectedRoute>}
          />

          {/* Store Owner */}
          <Route
            path="/owner/dashboard"
            element={<ProtectedRoute roles={['store_owner']}><OwnerDashboard /></ProtectedRoute>}
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
