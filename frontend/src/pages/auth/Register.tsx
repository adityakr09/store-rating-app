import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../../api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Star } from 'lucide-react';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e: any = {};
    if (!form.name) e.name = 'Name is required';
    else if (form.name.length < 20) e.name = 'Name must be at least 20 characters';
    else if (form.name.length > 60) e.name = 'Name must be at most 60 characters';

    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email format';

    if (!form.address) e.address = 'Address is required';
    else if (form.address.length > 400) e.address = 'Address too long (max 400 chars)';

    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 8) e.password = 'Min 8 characters';
    else if (form.password.length > 16) e.password = 'Max 16 characters';
    else if (!/[A-Z]/.test(form.password)) e.password = 'Must include an uppercase letter';
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password))
      e.password = 'Must include a special character';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await registerApi(form);
      toast.success('Account created! Please log in.');
      navigate('/login');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string, v: string) => setForm({ ...form, [k]: v });

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
        padding: 24,
      }}
    >
      <div style={{ width: '100%', maxWidth: 460 }} className="fade-in">
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: 14,
              background: 'rgba(124,106,247,0.15)',
              border: '1px solid rgba(124,106,247,0.3)',
              marginBottom: 16,
            }}
          >
            <Star size={24} color="#7c6af7" />
          </div>
          <h1 style={{ margin: 0, fontSize: 26 }}>Create Account</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text2)', fontSize: 14 }}>
            Join RateStore as a normal user
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="label">Full Name <span style={{ color: 'var(--text2)' }}>(20–60 chars)</span></label>
              <input className="input" placeholder="e.g. Aditya Kumar Sharma Bengaluru" value={form.name} onChange={(e) => set('name', e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                {errors.name && <p className="error-text" style={{ margin: 0 }}>{errors.name}</p>}
                <span style={{ fontSize: 11, color: 'var(--text2)', marginLeft: 'auto' }}>{form.name.length}/60</span>
              </div>
            </div>

            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>

            <div>
              <label className="label">Address <span style={{ color: 'var(--text2)' }}>(max 400 chars)</span></label>
              <textarea
                className="input"
                rows={2}
                placeholder="Your full address"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                style={{ resize: 'vertical' }}
              />
              {errors.address && <p className="error-text">{errors.address}</p>}
            </div>

            <div>
              <label className="label">Password <span style={{ color: 'var(--text2)' }}>(8–16 chars, 1 uppercase, 1 special)</span></label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => set('password', e.target.value)}
                  style={{ paddingRight: 40 }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text2)', padding: 0, display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="error-text">{errors.password}</p>}
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text2)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent2)', textDecoration: 'none', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
