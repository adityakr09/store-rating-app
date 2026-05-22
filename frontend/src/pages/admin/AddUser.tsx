import React, { useState } from 'react';
import Layout from '../../components/Layout';
import { createUser } from '../../api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, UserPlus } from 'lucide-react';

const AddUser: React.FC = () => {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'normal' });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e: any = {};
    if (!form.name) e.name = 'Required';
    else if (form.name.length < 20) e.name = 'Min 20 characters';
    else if (form.name.length > 60) e.name = 'Max 60 characters';
    if (!form.email) e.email = 'Required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    if (!form.address) e.address = 'Required';
    else if (form.address.length > 400) e.address = 'Max 400 characters';
    if (!form.password) e.password = 'Required';
    else if (form.password.length < 8) e.password = 'Min 8 characters';
    else if (form.password.length > 16) e.password = 'Max 16 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Must include uppercase';
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) e.password = 'Must include special character';
    if (!form.role) e.role = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await createUser(form);
      toast.success('User created successfully!');
      setForm({ name: '', email: '', address: '', password: '', role: 'normal' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string, v: string) => setForm({ ...form, [k]: v });

  return (
    <Layout>
      <div style={{ maxWidth: 520 }} className="fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <UserPlus size={20} color="#7c6af7" />
          <h2 style={{ margin: 0, fontSize: 22 }}>Add New User</h2>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="label">Full Name <span style={{ color: 'var(--text2)' }}>(20–60 chars)</span></label>
              <input className="input" placeholder="Enter full name" value={form.name} onChange={(e) => set('name', e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
                {errors.name && <p className="error-text" style={{ margin: 0 }}>{errors.name}</p>}
                <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 'auto' }}>{form.name.length}/60</span>
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="user@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>

            <div>
              <label className="label">Address</label>
              <textarea className="input" rows={2} placeholder="Full address" value={form.address} onChange={(e) => set('address', e.target.value)} style={{ resize: 'vertical' }} />
              {errors.address && <p className="error-text">{errors.address}</p>}
            </div>

            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="input" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={(e) => set('password', e.target.value)} style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text2)', padding: 0, display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="error-text">{errors.password}</p>}
            </div>

            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => set('role', e.target.value)}>
                <option value="normal">Normal User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store Owner</option>
              </select>
              {errors.role && <p className="error-text">{errors.role}</p>}
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ justifyContent: 'center', marginTop: 4 }}>
              {loading ? <span className="spinner" /> : 'Create User'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default AddUser;
