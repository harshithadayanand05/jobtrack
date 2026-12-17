import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { Spinner } from '../components/Spinner';
import { STATUSES, JOB_TYPES } from '../utils/constants';
import { toInputDate, todayInput } from '../utils/format';

const EMPTY_FORM = {
  company: '',
  jobTitle: '',
  jobType: 'Internship',
  status: 'Applied',
  location: '',
  salary: '',
  appliedDate: todayInput(),
  deadline: '',
  applicationLink: '',
  description: '',
  notes: '',
};

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export default function ApplicationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/applications/${id}`)
      .then((res) => {
        const app = res.data.application;
        setForm({
          company: app.company || '',
          jobTitle: app.jobTitle || '',
          jobType: app.jobType || 'Internship',
          status: app.status || 'Applied',
          location: app.location || '',
          salary: app.salary || '',
          appliedDate: toInputDate(app.appliedDate),
          deadline: toInputDate(app.deadline),
          applicationLink: app.applicationLink || '',
          description: app.description || '',
          notes: app.notes || '',
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    // Empty optional dates are removed so the server keeps its defaults.
    const payload = { ...form };
    if (!payload.appliedDate) delete payload.appliedDate;

    try {
      const res = isEdit
        ? await api.put(`/applications/${id}`, payload)
        : await api.post('/applications', payload);
      const savedId = isEdit ? id : res.data.application._id;
      toast.success(isEdit ? 'Application updated' : 'Application added');
      navigate(`/applications/${savedId}`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link to="/applications" className="text-sm text-indigo-600 hover:underline">← Back to applications</Link>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          {isEdit ? 'Edit application' : 'Add application'}
        </h1>
      </div>

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="card space-y-6 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company *">
            <input name="company" required maxLength={120} className="input" value={form.company} onChange={handleChange} />
          </Field>
          <Field label="Job title *">
            <input name="jobTitle" required maxLength={120} className="input" value={form.jobTitle} onChange={handleChange} />
          </Field>
          <Field label="Job type">
            <select name="jobType" className="input" value={form.jobType} onChange={handleChange}>
              {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Status">
            <select name="status" className="input" value={form.status} onChange={handleChange}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Location">
            <input name="location" maxLength={120} className="input" value={form.location} onChange={handleChange} />
          </Field>
          <Field label="Salary or stipend">
            <input name="salary" maxLength={80} placeholder="e.g. ₹25,000 / month" className="input" value={form.salary} onChange={handleChange} />
          </Field>
          <Field label="Applied on">
            <input name="appliedDate" type="date" className="input" value={form.appliedDate} onChange={handleChange} />
          </Field>
          <Field label="Application deadline">
            <input name="deadline" type="date" className="input" value={form.deadline} onChange={handleChange} />
          </Field>
          <Field label="Application link" className="sm:col-span-2">
            <input name="applicationLink" type="url" placeholder="https://" className="input" value={form.applicationLink} onChange={handleChange} />
          </Field>
        </div>

        <Field label="Job description">
          <textarea name="description" rows={5} maxLength={5000} className="input" value={form.description} onChange={handleChange} />
        </Field>
        <Field label="Notes">
          <textarea name="notes" rows={3} maxLength={5000} className="input" value={form.notes} onChange={handleChange} />
        </Field>

        <div className="flex justify-end gap-3">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </div>
  );
}
