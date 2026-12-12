const STATUS_STYLES = {
  Applied: 'bg-slate-100 text-slate-700 border-slate-200',
  'Under Review': 'bg-blue-50 text-blue-800 border-blue-200',
  Shortlisted: 'bg-violet-50 text-violet-800 border-violet-200',
  'Interview Scheduled': 'bg-amber-50 text-amber-800 border-amber-200',
  Selected: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  Open: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Closed: 'bg-slate-100 text-slate-600 border-slate-200',
  Paused: 'bg-amber-50 text-amber-800 border-amber-200'
};

const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
