import React, { useState } from 'react';
import Layout from '../../components/Layout';
import { createStore } from '../../api';
import toast from 'react-hot-toast';
import { ShoppingBag } from 'lucide-react';

const AddStore: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: any = {};
    if (!form.name) e.name = 'Required';
    else if (form.name.length < 20) e.name = 'Min 20 characters';
    else if (form.name.length > 60) e.name = 'Max 60 characters';
    if (!form.email) e.email = 'Required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.address) e.address = 'Required';
    else if (form.address.length > 400) e.address = 'Max 400 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload: any = { name: form.name, email: form.email, address: form.address };
      if (form.ownerId) payload.ownerId = parseInt(form.ownerId);
      await createStore(payload);
      toast.success('Store created!');
      setForm({ name: '', email: '', address: '', ownerId: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create store');
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string, v: string) => setForm({ ...form, [k]: v });

  return (
    <Layout>
      <div style={{ maxWidth: 520 }} className="fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <ShoppingBag size={20} color="#7c6af7" />
          <h2 style={{ margin: 0, fontSize: 22 }}>Add New Store</h2>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="label">Store Name <span style={{ color: 'var(--text2)' }}>(20–60 chars)</span></label>
              <input className="input" placeholder="Enter store name" value={form.name} onChange={(e) => set('name', e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                {errors.name && <p className="error-text" style={{ margin: 0 }}>{errors.name}</p>}
                <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 'auto' }}>{form.name.length}/60</span>
              </div>
            </div>

            <div>
              <label className="label">Store Email</label>
              <input className="input" type="email" placeholder="store@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>

            <div>
              <label className="label">Address</label>
              <textarea className="input" rows={2} placeholder="Full store address" value={form.address} onChange={(e) => set('address', e.target.value)} style={{ resize: 'vertical' }} />
              {errors.address && <p className="error-text">{errors.address}</p>}
            </div>

            <div>
              <label className="label">Owner ID <span style={{ color: 'var(--text2)' }}>(optional — ID of a store_owner user)</span></label>
              <input className="input" type="number" placeholder="e.g. 5" value={form.ownerId} onChange={(e) => set('ownerId', e.target.value)} />
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ justifyContent: 'center', marginTop: 4 }}>
              {loading ? <span className="spinner" /> : 'Create Store'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default AddStore;
