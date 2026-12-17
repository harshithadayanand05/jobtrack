import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Search, Eye, Pencil, Trash2, Briefcase } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { Spinner } from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { STATUSES, SORT_OPTIONS, getPrefs } from '../utils/constants';
import { formatDate } from '../utils/format';

export default function Applications() {
  const navigate = useNavigate();
  const prefs = getPrefs();

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState(prefs.defaultSort);
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce the search box so we don't request on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setLoading(true);
    api
      .get('/applications', {
        params: {
          q: query || undefined,
          status: status || undefined,
          sort,
          page,
          limit: prefs.pageSize,
        },
      })
      .then((res) => {
        setItems(res.data.items);
        setPagination(res.data.pagination);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
    // prefs.pageSize is read once per mount; changing it in Settings applies on the next visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, status, sort, page, refreshKey]);

  const filtersActive = Boolean(query || status);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/applications/${toDelete._id}`);
      toast.success('Application deleted');
      setToDelete(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Applications</h1>
          <p className="text-sm text-slate-500">{pagination.total} total</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/applications/new')}>
          <Plus size={16} /> Add application
        </button>
      </div>

      <div className="card flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input
            className="input pl-9"
            placeholder="Search company or role"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <select className="input sm:w-48" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select className="input sm:w-48" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title={filtersActive ? 'No matching applications' : 'No applications yet'}
            description={
              filtersActive
                ? 'Try a different search or clear the filters.'
                : 'Add your first application to start tracking your progress.'
            }
            action={
              !filtersActive && (
                <button className="btn-primary" onClick={() => navigate('/applications/new')}>
                  <Plus size={16} /> Add application
                </button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Company / Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {items.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link to={`/applications/${app._id}`} className="font-medium text-slate-900 hover:text-indigo-600">
                        {app.company}
                      </Link>
                      <p className="text-xs text-slate-500">{app.jobTitle}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(app.appliedDate)}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(app.deadline)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link to={`/applications/${app._id}`} className="rounded p-1.5 text-slate-500 hover:bg-slate-100" aria-label="View">
                          <Eye size={16} />
                        </Link>
                        <Link to={`/applications/${app._id}/edit`} className="rounded p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Edit">
                          <Pencil size={16} />
                        </Link>
                        <button onClick={() => setToDelete(app)} className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete application?"
        message={`This permanently deletes "${toDelete?.jobTitle}" at ${toDelete?.company} and its interview records.`}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
