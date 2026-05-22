import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/Layout';
import { getStores } from '../../api';
import { ChevronUp, ChevronDown, Search, X } from 'lucide-react';
import StarRating from '../../components/StarRating';
import toast from 'react-hot-toast';

const AdminStores: React.FC = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ by: 'createdAt', order: 'DESC' as 'ASC' | 'DESC' });

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { sortBy: sort.by, sortOrder: sort.order };
      if (filters.name) params.name = filters.name;
      if (filters.address) params.address = filters.address;
      const res = await getStores(params);
      setStores(res.data);
    } catch {
      toast.error('Failed to load stores');
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const toggleSort = (field: string) =>
    setSort((s) => s.by === field ? { by: field, order: s.order === 'ASC' ? 'DESC' : 'ASC' } : { by: field, order: 'ASC' });

  const SortIcon = ({ field }: { field: string }) =>
    sort.by === field ? (sort.order === 'ASC' ? <ChevronUp size={13} /> : <ChevronDown size={13} />) : <ChevronDown size={13} style={{ opacity: 0.3 }} />;

  return (
    <Layout>
      <div className="fade-in">
        <h2 style={{ margin: '0 0 24px', fontSize: 24 }}>Stores</h2>

        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {(['name', 'address'] as const).map((field) => (
              <div key={field} style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text2)' }} />
                <input
                  className="input"
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={filters[field]}
                  onChange={(e) => setFilters({ ...filters, [field]: e.target.value })}
                  style={{ paddingLeft: 32 }}
                />
              </div>
            ))}
            <button className="btn-secondary" onClick={() => setFilters({ name: '', address: '' })}>
              <X size={14} /> Clear
            </button>
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[['name', 'Name'], ['email', 'Email'], ['address', 'Address']].map(([f, l]) => (
                    <th key={f} onClick={() => toggleSort(f)}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {l} <SortIcon field={f} />
                      </span>
                    </th>
                  ))}
                  <th>Rating</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></td></tr>
                ) : stores.length === 0 ? (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text2)', padding: 40 }}>No stores found</td></tr>
                ) : (
                  stores.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 500 }}>{s.name}</td>
                      <td style={{ color: 'var(--text2)' }}>{s.email}</td>
                      <td style={{ color: 'var(--text2)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.address}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <StarRating value={Math.round(parseFloat(s.averageRating || '0'))} readOnly size={14} />
                          <span style={{ fontSize: 13, color: 'var(--text2)' }}>
                            {s.averageRating ? `${s.averageRating} (${s.ratingCount})` : 'No ratings'}
                          </span>
                        </div>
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

export default AdminStores;
