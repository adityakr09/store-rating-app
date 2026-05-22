import React, { useEffect, useState, useCallback } from 'react';
import Layout from '../../components/Layout';
import { getStores, submitRating, updateRating } from '../../api';
import StarRating from '../../components/StarRating';
import { Search, X, ChevronUp, ChevronDown, MapPin, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

const UserStores: React.FC = () => {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ by: 'createdAt', order: 'DESC' as 'ASC' | 'DESC' });
  const [ratingModal, setRatingModal] = useState<any>(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);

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

  const openRatingModal = (store: any) => {
    setRatingModal(store);
    setRatingValue(store.userRating?.value || 0);
  };

  const handleSubmitRating = async () => {
    if (!ratingValue) return toast.error('Please select a rating');
    setRatingLoading(true);
    try {
      if (ratingModal.userRating) {
        await updateRating(ratingModal.userRating.id, ratingValue);
        toast.success('Rating updated!');
      } else {
        await submitRating({ storeId: ratingModal.id, value: ratingValue });
        toast.success('Rating submitted!');
      }
      setRatingModal(null);
      fetchStores();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setRatingLoading(false);
    }
  };

  const SortIcon = ({ field }: { field: string }) =>
    sort.by === field ? (sort.order === 'ASC' ? <ChevronUp size={13} /> : <ChevronDown size={13} />) : <ChevronDown size={13} style={{ opacity: 0.3 }} />;

  return (
    <Layout>
      <div className="fade-in">
        <h2 style={{ margin: '0 0 24px', fontSize: 24 }}>Browse Stores</h2>

        {/* Filters */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text2)' }} />
              <input className="input" placeholder="Search by name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} style={{ paddingLeft: 32 }} />
            </div>
            <div style={{ position: 'relative' }}>
              <MapPin size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text2)' }} />
              <input className="input" placeholder="Search by address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} style={{ paddingLeft: 32 }} />
            </div>
            <button className="btn-secondary" onClick={() => setFilters({ name: '', address: '' })}>
              <X size={14} /> Clear
            </button>
          </div>
        </div>

        {/* Sort bar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {[['name', 'Name'], ['address', 'Address']].map(([f, l]) => (
            <button key={f} className={`btn-secondary`} style={{ padding: '6px 12px', fontSize: 12, ...(sort.by === f ? { borderColor: 'var(--accent)', color: 'var(--accent2)' } : {}) }} onClick={() => toggleSort(f)}>
              {l} <SortIcon field={f} />
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', paddingTop: 60 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div>
        ) : stores.length === 0 ? (
          <p style={{ color: 'var(--text2)', textAlign: 'center', paddingTop: 40 }}>No stores found.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {stores.map((store) => (
              <div key={store.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{store.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text2)', fontSize: 12 }}>
                    <Mail size={12} /> {store.email}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text2)', fontSize: 12, marginTop: 4 }}>
                    <MapPin size={12} /> {store.address}
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div>
                      <p style={{ margin: 0, fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Overall Rating</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <StarRating value={Math.round(parseFloat(store.averageRating || '0'))} readOnly size={16} />
                        <span style={{ fontSize: 13, color: 'var(--text2)' }}>
                          {store.averageRating ? `${store.averageRating} (${store.ratingCount})` : 'Not rated'}
                        </span>
                      </div>
                    </div>
                    {store.userRating && (
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>Your Rating</p>
                        <StarRating value={store.userRating.value} readOnly size={16} />
                      </div>
                    )}
                  </div>

                  <button
                    className="btn-primary"
                    style={{ width: '100%', justifyContent: 'center', fontSize: 13, padding: '8px 16px' }}
                    onClick={() => openRatingModal(store)}
                  >
                    {store.userRating ? 'Update Rating' : 'Rate This Store'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {ratingModal && (
        <div onClick={() => setRatingModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} className="card fade-in" style={{ width: '100%', maxWidth: 380 }}>
            <h3 style={{ margin: '0 0 4px' }}>{ratingModal.userRating ? 'Update Rating' : 'Rate Store'}</h3>
            <p style={{ margin: '0 0 20px', color: 'var(--text2)', fontSize: 13 }}>{ratingModal.name}</p>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
              <StarRating value={ratingValue} onChange={setRatingValue} size={36} />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setRatingModal(null)}>Cancel</button>
              <button className="btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={handleSubmitRating} disabled={ratingLoading || !ratingValue}>
                {ratingLoading ? <span className="spinner" /> : ratingModal.userRating ? 'Update' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default UserStores;
