import React, { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { getOwnerDashboard } from '../../api';
import StarRating from '../../components/StarRating';
import { ChevronUp, ChevronDown, Star, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const OwnerDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState({ by: 'submittedAt', order: 'DESC' as 'ASC' | 'DESC' });

  useEffect(() => {
    getOwnerDashboard()
      .then((r) => setData(r.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const toggleSort = (field: string) =>
    setSort((s) => s.by === field ? { by: field, order: s.order === 'ASC' ? 'DESC' : 'ASC' } : { by: field, order: 'ASC' });

  const sorted = data?.raters
    ? [...data.raters].sort((a, b) => {
        const dir = sort.order === 'ASC' ? 1 : -1;
        if (sort.by === 'value') return (a.value - b.value) * dir;
        if (sort.by === 'name') return a.user.name.localeCompare(b.user.name) * dir;
        if (sort.by === 'email') return a.user.email.localeCompare(b.user.email) * dir;
        return (new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()) * dir;
      })
    : [];

  const SortIcon = ({ field }: { field: string }) =>
    sort.by === field ? (sort.order === 'ASC' ? <ChevronUp size={13} /> : <ChevronDown size={13} />) : <ChevronDown size={13} style={{ opacity: 0.3 }} />;

  if (loading)
    return <Layout><div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div></Layout>;

  if (!data)
    return <Layout><p style={{ color: 'var(--text2)', textAlign: 'center', paddingTop: 60 }}>No store found for your account.</p></Layout>;

  return (
    <Layout>
      <div className="fade-in">
        <h2 style={{ margin: '0 0 6px', fontSize: 24 }}>{data.store.name}</h2>
        <p style={{ margin: '0 0 28px', color: 'var(--text2)', fontSize: 14 }}>{data.store.address}</p>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
          <div className="stat-card">
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 10, background: 'rgba(251,191,36,0.15)', border: '1px solid rgba(251,191,36,0.3)', marginBottom: 8 }}>
              <Star size={18} color="#fbbf24" />
            </div>
            <p style={{ margin: 0, fontSize: 32, fontWeight: 700, fontFamily: 'Fraunces, serif' }}>
              {data.averageRating || '—'}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Average Rating</p>
            <StarRating value={Math.round(parseFloat(data.averageRating || '0'))} readOnly size={14} />
          </div>

          <div className="stat-card">
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: 10, background: 'rgba(124,106,247,0.15)', border: '1px solid rgba(124,106,247,0.3)', marginBottom: 8 }}>
              <Users size={18} color="#7c6af7" />
            </div>
            <p style={{ margin: 0, fontSize: 32, fontWeight: 700, fontFamily: 'Fraunces, serif' }}>{data.totalRatings}</p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Ratings</p>
          </div>
        </div>

        <h3 style={{ margin: '0 0 16px', fontSize: 18 }}>Ratings Received</h3>
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[['name', 'User Name'], ['email', 'Email'], ['value', 'Rating'], ['submittedAt', 'Date']].map(([f, l]) => (
                    <th key={f} onClick={() => toggleSort(f)}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {l} <SortIcon field={f} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text2)', padding: 40 }}>No ratings yet</td></tr>
                ) : (
                  sorted.map((r: any) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 500 }}>{r.user.name}</td>
                      <td style={{ color: 'var(--text2)' }}>{r.user.email}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <StarRating value={r.value} readOnly size={14} />
                          <span style={{ fontSize: 13, color: 'var(--text2)' }}>{r.value}/5</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text2)', fontSize: 13 }}>
                        {new Date(r.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OwnerDashboard;
