import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Store,
  Star,
  LogOut,
  Key,
  ShoppingBag,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const adminNav: NavItem[] = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <LayoutDashboard size={16} /> },
    { label: 'Users', path: '/admin/users', icon: <Users size={16} /> },
    { label: 'Stores', path: '/admin/stores', icon: <Store size={16} /> },
    { label: 'Add User', path: '/admin/add-user', icon: <Users size={16} /> },
    { label: 'Add Store', path: '/admin/add-store', icon: <ShoppingBag size={16} /> },
    { label: 'Change Password', path: '/change-password', icon: <Key size={16} /> },
  ];

  const normalNav: NavItem[] = [
    { label: 'Stores', path: '/stores', icon: <Store size={16} /> },
    { label: 'Change Password', path: '/change-password', icon: <Key size={16} /> },
  ];

  const ownerNav: NavItem[] = [
    { label: 'My Store', path: '/owner/dashboard', icon: <Star size={16} /> },
    { label: 'Change Password', path: '/change-password', icon: <Key size={16} /> },
  ];

  const navItems =
    user?.role === 'admin'
      ? adminNav
      : user?.role === 'store_owner'
      ? ownerNav
      : normalNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 220,
          background: 'var(--bg2)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 16px',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
        }}
      >
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontFamily: 'Fraunces, serif' }}>
            RateStore
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text2)' }}>
            {user?.name?.split(' ')[0]}
            <span
              className={`badge badge-${user?.role}`}
              style={{ marginLeft: 8 }}
            >
              {user?.role?.replace('_', ' ')}
            </span>
          </p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <button className="sidebar-link" onClick={handleLogout}>
          <LogOut size={16} />
          Log out
        </button>
      </aside>

      {/* Main */}
      <main
        style={{
          marginLeft: 220,
          flex: 1,
          padding: 32,
          minHeight: '100vh',
        }}
      >
        {children}
      </main>
    </div>
  );
};

export default Layout;
