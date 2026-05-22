import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/Layout';
import { getUsers, getUserById } from '../../api';
import { ChevronUp, ChevronDown, Search, X, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ by: 'createdAt', order: 'DESC' as 'ASC' | 'DESC' });
  const [selected, setSelected] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { sortBy: sort.by, sortOrder: sort.order };
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      if (filters.role) params.role = filters.role;
      const res = await getUsers(params);
      setUsers(res.data);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const toggleSort = (field: string) =>
    setSort((s) => s.by === field ? { by: field, order: s.order === 'ASC' ? 'DESC' : 'ASC' } : { by: field, order: 'ASC' });

  const openModal = async (id: number) => {
    setModalLoading(true);
    setModalOpen(true);
    try {
      const res = await getUserById(id);
      setSelected(res.data);
    } catch {
      toast.error('Failed to load user');
    } finally {
      setModalLoading(false);
    }
  };

  const SortIcon = ({ field }: { field: string }) =>
    sort.by === field
      ? sort.order === 'ASC' ? <ChevronUp size={13} /> : <ChevronDown size={13} />
      : <ChevronDown size={13} style={{ opacity: 0.3 }} />;

  return (
    <Layout>
      <div className="fade-in">
        <h2 style={{ margin: '0 0 24px', fontSize: 24 }}>Users</h2>

        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            {(['name', 'email', 'address'] as const).map((field) => (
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
            <select className="input" value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="normal">Normal</option>
              <option value="store_owner">Store Owner</option>
            </select>
            <button className="btn-secondary" onClick={() => setFilters({ name: '', email: '', address: '', role: '' })}>
              <X size={14} /> Clear
            </button>
          </div>
        </div>

        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[['name', 'Name'], ['email', 'Email'], ['address', 'Address'], ['role', 'Role']].map(([f, l]) => (
                    <th key={f} onClick={() => toggleSort(f)}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{l} <SortIcon field={f} /></span>
                    </th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></td></tr>
                ) : users.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text2)', padding: 40 }}>No users found</td></tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 500 }}>{u.name}</td>
                      <td style={{ color: 'var(--text2)' }}>{u.email}</td>
                      <td style={{ color: 'var(--text2)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.address}</td>
                      <td><span className={`badge badge-${u.role}`}>{u.role.replace('_', ' ')}</span></td>
                      <td>
                        <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openModal(u.id)}>
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div onClick={() => setModalOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} className="card fade-in" style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
            <button onClick={() => setModalOpen(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text2)' }}>
              <X size={18} />
            </button>
            {modalLoading ? (
              <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
            ) : selected ? (
              <>
                <h3 style={{ margin: '0 0 20px' }}>User Details</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[['Name', selected.name], ['Email', selected.email], ['Address', selected.address]].map(([l, v]) => (
                    <div key={l}>
                      <p className="label" style={{ marginBottom: 2 }}>{l}</p>
                      <p style={{ margin: 0, fontSize: 14 }}>{v}</p>
                    </div>
                  ))}
                  <div>
                    <p className="label" style={{ marginBottom: 4 }}>Role</p>
                    <span className={`badge badge-${selected.role}`}>{selected.role.replace('_', ' ')}</span>
                  </div>
                  {selected.role === 'store_owner' && selected.stores?.length > 0 && (
                    <div>
                      <p className="label" style={{ marginBottom: 4 }}>Store</p>
                      <p style={{ margin: 0, fontSize: 14 }}>{selected.stores[0]?.name}</p>
                    </div>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AdminUsers;
