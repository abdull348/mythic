import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ScanFace, Trash2 } from 'lucide-react';
import TimeRequestModal from './TimeRequestModal';

const HEADERS = ['User', 'Project', 'Request Title', 'Status', 'Actions'];

export default function TimeRequestTable({ isLoading: externalLoading }) {
  const { user } = useSelector((state) => state.user);
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(externalLoading || false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const capitalizeFirst = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : str;

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/join-project/time-extension', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch requests');

      const data = await res.json();

      const formatted = data.map((ext) => ({
        id: `${ext.joinProjectId}_${ext.extensionIndex}`,
        joinProjectId: ext.joinProjectId,
        extensionIndex: ext.extensionIndex,
        userName: ext.userId?.name || 'Unknown User',
        projectName: ext.projectId?.projectName || 'Unknown Project',
        requestTitle: ext.type || 'Time Extension',
        requestDescription: ext.adminNotes || '',
        currentDuration: ext.currentDuration || '',
        requestedExtension: `${ext.hours}h ${ext.minutes}m`,
        status: capitalizeFirst(ext.status),
        createdAt: ext.requestedAt,
      }));

      setRequests(formatted);
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleApprove = async (request, amountUSD, adminNotes) => {
    try {
      const res = await fetch('/api/join-project/time-extension/approve', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
        body: JSON.stringify({
          joinProjectId: request.joinProjectId,
          extensionIndex: request.extensionIndex,
          amountUSD,
          adminNotes,
        }),
      });

      if (!res.ok) throw new Error('Failed to approve');

      setRequests((prev) =>
        prev.map((req) =>
          req.id === request.id
            ? { ...req, status: 'Approved', amountUSD }
            : req
        )
      );
    } catch (err) {
      console.error('Approve error:', err);
    }
  };
  const handleDecline = async (request, amountUSD, adminNotes) => {
    try {
      const res = await fetch('/api/join-project/time-extension/reject', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
        body: JSON.stringify({
          joinProjectId: request.joinProjectId,
          extensionIndex: request.extensionIndex,
          amountUSD,
          adminNotes,
        }),
      });

      if (!res.ok) throw new Error('Failed to reject');

      setRequests((prev) =>
        prev.map((req) =>
          req.id === request.id
            ? { ...req, status: 'Declined', amountUSD }
            : req
        )
      );
    } catch (err) {
      console.error('Reject error:', err);
    }
  };

  const handleView = (request) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Declined':
        return 'bg-red-100 text-red-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <div className='bg-white rounded-md shadow-sm overflow-hidden border border-gray-100 mt-6'>
        <div className='overflow-x-auto'>
          <table className='min-w-full divide-y divide-gray-200'>
            <thead className='bg-gray-50'>
              <tr>
                {HEADERS.map((title, idx) => (
                  <th
                    key={idx}
                    className={`px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider ${
                      title === 'Actions' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className='bg-white divide-y divide-gray-200'>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className='py-10 text-center text-gray-500'>
                    <div className='flex justify-center items-center gap-2'>
                      <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
                      <span>Loading time request..</span>
                    </div>
                  </td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className='py-10 text-center text-gray-500'>
                    No request available.
                  </td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id}>
                    <td className='px-6 py-3 whitespace-nowrap'>
                      <div className='text-sm text-gray-900'>
                        {request.userName}
                      </div>
                    </td>
                    <td className='px-6 py-3 whitespace-nowrap'>
                      <div className='text-sm text-gray-900'>
                        {request.projectName}
                      </div>
                    </td>
                    <td className='px-6 py-3'>
                      <div className='text-sm text-gray-900 line-clamp-1'>
                        {request.requestTitle}
                      </div>
                    </td>
                    <td className='px-6 py-2 whitespace-nowrap'>
                      <span
                        className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusStyle(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </td>
                    <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2'>
                      <button
                        onClick={() => handleView(request)}
                        className='text-indigo-600 hover:text-indigo-900'
                      >
                        <ScanFace className='w-4 h-4' />
                      </button>
                      <button className='text-red-600 hover:text-red-800'>
                        <Trash2 className='w-4 h-4' />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <TimeRequestModal
          request={selectedRequest}
          onClose={() => setIsModalOpen(false)}
          onApprove={(amountUSD, adminNotes) =>
            handleApprove(selectedRequest, amountUSD, adminNotes)
          }
          onDecline={(amountUSD, adminNotes) =>
            handleDecline(selectedRequest, amountUSD, adminNotes)
          }
        />
      )}
    </>
  );
}
