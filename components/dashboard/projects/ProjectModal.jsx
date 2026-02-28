import { X, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function ProjectModal({
  isOpen,
  onClose,
  project,
  onApprove,
  onDecline,
}) {
  const [timeRemaining, setTimeRemaining] = useState('--');
  const getEndTimeMs = () => {
    if (!project?.endTime) return null;
    if (typeof project.endTime === 'number') return project.endTime;
    if (typeof project.endTime === 'string') return Date.parse(project.endTime);
    return null;
  };

  useEffect(() => {
    const endTimeMs = getEndTimeMs();
    if (!endTimeMs) return;

    const interval = setInterval(() => {
      const diff = endTimeMs - Date.now();
      if (diff <= 0) {
        setTimeRemaining('Completed');
        clearInterval(interval);
        return;
      }
      const days = Math.floor(diff / (24 * 3600000));
      const hours = Math.floor((diff % (24 * 3600000)) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      setTimeRemaining(
        [
          days > 0 ? `${days}d` : null,
          hours > 0 ? `${hours}h` : null,
          `${minutes}m`,
          `${seconds}s`,
        ]
          .filter(Boolean)
          .join(' ')
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [project?.endTime]);

  if (!isOpen || !project) return null;
  const updateStatus = async (status) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/project-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          userId: project.userId,
          status,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update status');
      }

      const data = await res.json();
      if (onStatusChange) onStatusChange(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) =>
    val !== undefined && val !== null ? `$${val.toLocaleString()}` : '—';

  const formatPercentage = (val) =>
    val !== undefined && val !== null ? `${val}%` : '—';

  const formatDuration = (val) =>
    val !== undefined && val !== null ? `${val} days` : '—';

  const detailField = (label, value) => (
    <div className='bg-gray-50 rounded-md px-4 py-2 shadow-sm border'>
      <h3 className='text-xs font-semibold text-gray-500'>{label}</h3>
      <p className='text-sm text-gray-900 break-words'>{value || '—'}</p>
    </div>
  );

  const renderStatusBadge = () => {
    const statusStyles = {
      Approved: 'bg-green-100 text-green-800',
      Declined: 'bg-red-100 text-red-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Consumed: 'bg-indigo-100 text-indigo-800',
    };

    return (
      <span
        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
          statusStyles[project.status] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {project.status === 'Consumed' && <Clock className='w-3 h-3' />}
        {project.status === 'Approved' && <CheckCircle2 className='w-3 h-3' />}
        {project.status === 'Declined' && <XCircle className='w-3 h-3' />}
        {project.status}
      </span>
    );
  };

  return (
    <div className='fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4'>
      <div className='bg-white rounded-xl w-full max-w-lg shadow-lg max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn'>
        <div className='flex justify-between items-center px-6 py-4 border-b'>
          <h2 className='text-xl font-bold text-gray-800'>
            Project Order Details
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='flex-1 overflow-y-auto px-6 py-3 space-y-2'>
          {detailField('Customer', project.customerName)}
          {detailField('GPU', project.projectName)}
          {detailField('Compute Power', project.computingPower)}
          {detailField('Duration', formatDuration(project.projectDuration))}
          {detailField('Budget', formatCurrency(project.projectBudget))}
          {detailField(
            'Security Deposit',
            formatCurrency(project.securityDeposit)
          )}
          {detailField('Profit %', formatPercentage(project.profitPercentage))}
          {detailField('Status', renderStatusBadge())}

          {project.status === 'Consumed' &&
            detailField('Time Remaining', timeRemaining)}
        </div>

        {project.status === 'pending' && (
          <div className='px-6 py-4 border-t flex gap-4 bg-white'>
            <button
              onClick={() =>
                onApprove(project.id, project.userId, project.projectJoinId)
              }
              className='flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-1.5 rounded-md shadow-sm transition'
            >
              <CheckCircle2 className='w-4 h-4' />
              Approve
            </button>
            <button
              onClick={() => onDecline(project.id, project.userId)}
              className='flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white py-1.5 rounded-md shadow-sm transition'
            >
              <XCircle className='w-4 h-4' />
              Decline
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
