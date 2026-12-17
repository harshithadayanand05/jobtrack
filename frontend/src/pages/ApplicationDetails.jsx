import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Pencil, Trash2, ExternalLink, Plus } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { Spinner } from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { STATUSES } from '../utils/constants';
import { formatDate, formatDateTime } from '../utils/format';

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{value || '—'}</dd>
    </div>
  );
}

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  useEffect(() => {
    Promise.all([api.get(`/applications/${id}`), api.get('/interviews', { params: { application: id } })])
      .then(([appRes, ivRes]) => {
        setApp(appRes.data.application);
        setInterviews(ivRes.data.interviews);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
        navigate('/applications', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const changeStatus = async (status) => {
    setSavingStatus(true);
    try {
      const res = await api.put(`/applications/${id}`, { status });
      setApp(res.data.application);
      toast.success(`Status set to ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/applications/${id}`);
      toast.success('Application deleted');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleting(false);
    }
  };

  if (loading) return <Spinner />;
  if (!app) return null;

  return (
    <div className="space-y-6">
      <Link to="/applications" className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline">
        <ArrowLeft size={16} /> Back to applications
      </Link>

      <div className="card flex flex-wrap items-start justify-between gap-4 p-6">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-slate-900">{app.company}</h1>
          <p className="text-slate-600">{app.jobTitle}</p>
          <div className="mt-3 flex items-center gap-3">
            <StatusBadge status={app.status} />
            <select
              className="input w-auto py-1 text-xs"
              value={app.status}
              disabled={savingStatus}
              onChange={(e) => changeStatus(e.target.value)}
              aria-label="Update status"
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to={`/applications/${id}/edit`} className="btn-secondary">
            <Pencil size={16} /> Edit
          </Link>
          <button className="btn-danger" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-4 font-medium text-slate-900">Details</h2>
          <dl className="grid gap-5 sm:grid-cols-2">
            <Detail label="Job type" value={app.jobType} />
            <Detail label="Location" value={app.location} />
            <Detail label="Salary / stipend" value={app.salary} />
            <Detail label="Applied on" value={formatDate(app.appliedDate)} />
            <Detail label="Deadline" value={formatDate(app.deadline)} />
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">Application link</dt>
              <dd className="mt-1 text-sm">
                {app.applicationLink ? (
                  <a href={app.applicationLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-indigo-600 hover:underline">
                    Open link <ExternalLink size={14} />
                  </a>
                ) : '—'}
              </dd>
            </div>
          </dl>
          <div className="mt-6 space-y-5">
            <Detail label="Job description" value={app.description} />
            <Detail label="Notes" value={app.notes} />
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-medium text-slate-900">Interviews</h2>
            <Link to={`/interviews?application=${id}`} className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline">
              <Plus size={14} /> Add
            </Link>
          </div>
          {interviews.length === 0 ? (
            <EmptyState title="No interviews recorded" description="Add an interview round to track it here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {interviews.map((iv) => (
                <li key={iv._id} className="py-3">
                  <p className="text-sm font-medium text-slate-900">{iv.roundName}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(iv.scheduledAt)}</p>
                  <p className="text-xs text-slate-500">Outcome: {iv.outcome}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete application?"
        message="This permanently deletes this application and its interview records. This cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
        busy={deleting}
      />
    </div>
  );
}
