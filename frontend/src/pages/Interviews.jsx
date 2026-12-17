import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, CalendarClock } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { Spinner } from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { OUTCOMES } from '../utils/constants';
import { formatDateTime, toInputDateTime } from '../utils/format';

const OUTCOME_STYLES = {
  Pending: 'bg-slate-100 text-slate-700',
  Passed: 'bg-emerald-50 text-emerald-700',
  Failed: 'bg-red-50 text-red-700',
  'No Show': 'bg-orange-50 text-orange-700',
};

const EMPTY_FORM = {
  application: '',
  roundName: 'Round 1',
  scheduledAt: '',
  location: '',
  outcome: 'Pending',
  notes: '',
  feedback: '',
};

export default function Interviews() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const presetHandled = useRef(false);

  useEffect(() => {
    Promise.all([api.get('/interviews'), api.get('/applications', { params: { limit: 50, sort: 'company' } })])
      .then(([ivRes, appRes]) => {
        setInterviews(ivRes.data.interviews);
        setApplications(appRes.data.items);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  // Opens the create form with the application preselected when arriving from an application's page.
  useEffect(() => {
    const presetApp = searchParams.get('application');
    if (presetApp && !presetHandled.current) {
      presetHandled.current = true;
      setForm({ ...EMPTY_FORM, application: presetApp });
      setEditingId(null);
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (iv) => {
    setEditingId(iv._id);
    setForm({
      application: iv.application?._id || '',
      roundName: iv.roundName,
      scheduledAt: toInputDateTime(iv.scheduledAt),
      location: iv.location || '',
      outcome: iv.outcome,
      notes: iv.notes || '',
      feedback: iv.feedback || '',
    });
    setModalOpen(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      roundName: form.roundName,
      scheduledAt: new Date(form.scheduledAt).toISOString(),
      location: form.location,
      outcome: form.outcome,
      notes: form.notes,
      feedback: form.feedback,
    };

    try {
      if (editingId) {
        await api.put(`/interviews/${editingId}`, payload);
        toast.success('Interview updated');
      } else {
        await api.post('/interviews', { ...payload, application: form.application });
        toast.success('Interview added');
      }
      setModalOpen(false);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/interviews/${toDelete._id}`);
      toast.success('Interview deleted');
      setToDelete(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const upcomingCount = interviews.filter((iv) => new Date(iv.scheduledAt) >= new Date()).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Interviews</h1>
          <p className="text-sm text-slate-500">{upcomingCount} upcoming · {interviews.length} total</p>
        </div>
        <button className="btn-primary" onClick={openCreate} disabled={applications.length === 0}>
          <Plus size={16} /> Add interview
        </button>
      </div>

      {applications.length === 0 && !loading && (
        <p className="text-sm text-slate-500">Add an application first, then record its interview rounds here.</p>
      )}

      <div className="card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : interviews.length === 0 ? (
          <EmptyState icon={CalendarClock} title="No interviews yet" description="Record interview rounds to keep dates, notes and feedback in one place." />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Application</th>
                  <th className="px-4 py-3">Round</th>
                  <th className="px-4 py-3">Scheduled</th>
                  <th className="px-4 py-3">Outcome</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {interviews.map((iv) => {
                  const isPast = new Date(iv.scheduledAt) < new Date();
                  return (
                    <tr key={iv._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        {iv.application ? (
                          <Link to={`/applications/${iv.application._id}`} className="font-medium text-slate-900 hover:text-indigo-600">
                            {iv.application.company}
                          </Link>
                        ) : '—'}
                        <p className="text-xs text-slate-500">{iv.application?.jobTitle}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{iv.roundName}</td>
                      <td className="px-4 py-3">
                        <span className={isPast ? 'text-slate-500' : 'font-medium text-amber-700'}>
                          {formatDateTime(iv.scheduledAt)}
                        </span>
                        {!isPast && <p className="text-xs text-amber-600">Upcoming</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${OUTCOME_STYLES[iv.outcome]}`}>
                          {iv.outcome}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEdit(iv)} className="rounded p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Edit interview">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => setToDelete(iv)} className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete interview">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        title={editingId ? 'Edit interview' : 'Add interview'}
        onClose={() => setModalOpen(false)}
        wide
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="interview-form" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <form id="interview-form" onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Application *</label>
            <select name="application" required disabled={Boolean(editingId)} className="input" value={form.application} onChange={handleChange}>
              <option value="">Select an application</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>{app.company} — {app.jobTitle}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Round name *</label>
            <input name="roundName" required maxLength={80} className="input" value={form.roundName} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Date and time *</label>
            <input name="scheduledAt" type="datetime-local" required className="input" value={form.scheduledAt} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Location or link</label>
            <input name="location" maxLength={200} className="input" value={form.location} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Outcome</label>
            <select name="outcome" className="input" value={form.outcome} onChange={handleChange}>
              {OUTCOMES.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Notes</label>
            <textarea name="notes" rows={3} maxLength={5000} className="input" value={form.notes} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Feedback</label>
            <textarea name="feedback" rows={3} maxLength={5000} className="input" value={form.feedback} onChange={handleChange} />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete interview?"
        message={`This removes the "${toDelete?.roundName}" round.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
