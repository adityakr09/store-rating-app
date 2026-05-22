import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { getAdminDashboard } from '../../api';
import { Users, Store, Star, Shield, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

interface Stats {
  totalUsers: number;
  totalAdmins: number;
  totalNormal: number;
  totalStoreOwners: number;
  totalStores: number;
  totalRatings: number;
}

const StatCard: React.FC<{
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}> = ({ label, value, icon, color }) => (
  <div className="stat-card fade-in">
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderRadius: 10,
        background: `${color}22`,
        border: `1px solid ${color}44`,
        marginBottom: 8,
      }}
    >
      <span style={{ color }}>{icon}</span>
    </div>
    <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: 'Fraunces, serif' }}>{value}</p>
    <p style={{ margin: 0, fontSize: 12, color: 'var(--text2)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
  </div>
);

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminDashboard()
      .then((r) => setStats(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
          <span className="spinner" style={{ width: 32, height: 32 }} />
        </div>
      </Layout>
    );

  return (
    <Layout>
      <div className="fade-in">
        <h2 style={{ margin: '0 0 8px', fontSize: 26 }}>Admin Dashboard</h2>
        <p style={{ margin: '0 0 32px', color: 'var(--text2)', fontSize: 14 }}>
          Platform overview at a glance
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          <StatCard label="Total Users" value={stats?.totalUsers || 0} icon={<Users size={18} />} color="#7c6af7" />
          <StatCard label="Total Stores" value={stats?.totalStores || 0} icon={<Store size={18} />} color="#34d399" />
          <StatCard label="Total Ratings" value={stats?.totalRatings || 0} icon={<Star size={18} />} color="#fbbf24" />
          <StatCard label="Admins" value={stats?.totalAdmins || 0} icon={<Shield size={18} />} color="#f87171" />
          <StatCard label="Normal Users" value={stats?.totalNormal || 0} icon={<UserCheck size={18} />} color="#60a5fa" />
          <StatCard label="Store Owners" value={stats?.totalStoreOwners || 0} icon={<Store size={18} />} color="#f59e0b" />
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
