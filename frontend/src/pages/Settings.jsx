import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { SORT_OPTIONS, PREFS_KEY, DEFAULT_PREFS, getPrefs } from '../utils/constants';

export default function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState(getPrefs);

  const savePrefs = (next) => {
    setPrefs(next);
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    toast.success('Preferences saved');
  };

  const resetPrefs = () => {
    localStorage.removeItem(PREFS_KEY);
    setPrefs(DEFAULT_PREFS);
    toast.success('Preferences reset');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Preferences are saved in this browser.</p>
      </div>

      <section className="card space-y-5 p-6">
        <h2 className="font-medium text-slate-900">Applications list</h2>
        <div>
          <label className="label">Default sort order</label>
          <select className="input" value={prefs.defaultSort} onChange={(e) => savePrefs({ ...prefs, defaultSort: e.target.value })}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Rows per page</label>
          <select className="input" value={prefs.pageSize} onChange={(e) => savePrefs({ ...prefs, pageSize: Number(e.target.value) })}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <p className="mt-1 text-xs text-slate-500">Applies the next time you open Applications.</p>
        </div>
        <div className="flex justify-end">
          <button className="btn-secondary" onClick={resetPrefs}>Reset to defaults</button>
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="font-medium text-slate-900">Session</h2>
        <p className="text-sm text-slate-600">Logging out removes the access token from this browser.</p>
        <div>
          <button className="btn-danger" onClick={handleLogout}>Log out</button>
        </div>
      </section>
    </div>
  );
}
