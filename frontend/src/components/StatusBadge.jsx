const STYLES = {
  Wishlist: 'bg-slate-100 text-slate-700',
  Applied: 'bg-blue-50 text-blue-700',
  Assessment: 'bg-violet-50 text-violet-700',
  Interview: 'bg-amber-50 text-amber-700',
  Offer: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
        STYLES[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {status}
    </span>
  );
}
