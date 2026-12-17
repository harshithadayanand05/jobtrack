export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '—';

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : '—';

// Converts a date to the "YYYY-MM-DD" value used by <input type="date">, in local time.
export const toInputDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

// Converts a date to the "YYYY-MM-DDTHH:mm" value used by <input type="datetime-local">.
export const toInputDateTime = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export const todayInput = () => toInputDate(new Date());
