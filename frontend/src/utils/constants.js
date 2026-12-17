export const STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
export const JOB_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract', 'Freelance'];
export const OUTCOMES = ['Pending', 'Passed', 'Failed', 'No Show'];
export const ACTIVE_STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview'];

export const STATUS_COLORS = {
  Wishlist: '#94a3b8',
  Applied: '#3b82f6',
  Assessment: '#8b5cf6',
  Interview: '#f59e0b',
  Offer: '#10b981',
  Rejected: '#ef4444',
};

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest applied' },
  { value: 'oldest', label: 'Oldest applied' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'company', label: 'Company A–Z' },
];

export const PREFS_KEY = 'jobtrack_prefs';
export const DEFAULT_PREFS = { defaultSort: 'newest', pageSize: 10 };

export const getPrefs = () => {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch {
    return DEFAULT_PREFS;
  }
};
