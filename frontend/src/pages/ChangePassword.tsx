import React, { useState } from 'react';
import { updatePassword } from '../api';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { Eye, EyeOff, Key } from 'lucide-react';

const ChangePassword: React.FC = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const validate = () => {
    const e: any = {};
    if (!newPassword) e.newPassword = 'Required';
    else if (newPassword.length < 8) e.newPassword = 'Min 8 characters';
    else if (newPassword.length > 16) e.newPassword = 'Max 16 characters';
    else if (!/[A-Z]/.test(newPassword)) e.newPassword = 'Must include an uppercase letter';
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword))
      e.newPassword = 'Must include a special character';
    if (newPassword !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await updatePassword(newPassword);
      toast.success('Password updated!');
      setNewPassword('');
      setConfirm('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ maxWidth: 480 }} className="fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
          <Key size={20} color="#7c6af7" />
          <h2 style={{ margin: 0, fontSize: 22 }}>Change Password</h2>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="label">New Password <span style={{ color: 'var(--text2)' }}>(8–16 chars, 1 uppercase, 1 special)</span></label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ paddingRight: 40 }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text2)', padding: 0, display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.newPassword && <p className="error-text">{errors.newPassword}</p>}
            </div>

            <div>
              <label className="label">Confirm New Password</label>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
              {errors.confirm && <p className="error-text">{errors.confirm}</p>}
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? <span className="spinner" /> : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default ChangePassword;
