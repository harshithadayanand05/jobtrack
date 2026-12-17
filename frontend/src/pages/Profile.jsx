import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [info, setInfo] = useState({ name: user?.name || '', email: user?.email || '' });
  const [savingInfo, setSavingInfo] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  const saveInfo = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const res = await api.put('/users/me', info);
      updateUser(res.data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingInfo(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put('/users/me/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Profile</h1>
        <p className="text-sm text-slate-500">Manage your personal details and password.</p>
      </div>

      <form onSubmit={saveInfo} className="card space-y-4 p-6">
        <h2 className="font-medium text-slate-900">Personal information</h2>
        <div>
          <label className="label">Full name</label>
          <input required maxLength={80} className="input" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" required className="input" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={savingInfo}>
            {savingInfo ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      <form onSubmit={savePassword} className="card space-y-4 p-6">
        <h2 className="font-medium text-slate-900">Change password</h2>
        <div>
          <label className="label">Current password</label>
          <input type="password" required className="input" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
        </div>
        <div>
          <label className="label">New password</label>
          <input type="password" required className="input" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
          <p className="mt-1 text-xs text-slate-500">At least 8 characters, including a letter and a number.</p>
        </div>
        <div>
          <label className="label">Confirm new password</label>
          <input type="password" required className="input" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={savingPassword}>
            {savingPassword ? 'Updating...' : 'Update password'}
          </button>
        </div>
      </form>
    </div>
  );
}
