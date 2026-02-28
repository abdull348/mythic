import {
  ScanFace,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  PauseCircle,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import AddRewardModal from './AddRewardModal';

const HEADERS = [
  'Project Name',
  'Company',
  'Customer',
  'Budget',
  'Duration',
  'Compute Power',
  'Security Deposit',
  'Profit',
  'Reward',
  'Status',
  'Actions',
];

export default function ProjectTable({
  projects,
  onView,
  onDelete,
  isLoading,
}) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [selectedProject, setSelectedProject] = React.useState(null);
  const [rewardAmount, setRewardAmount] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [projectList, setProjectList] = useState(projects);

  useEffect(() => {
    setProjectList(projects);
  }, [projects]);

  const statusStyles = {
    pending: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-green-100 text-green-800',
    declined: 'bg-red-100 text-red-800',
    consumed: 'bg-indigo-100 text-indigo-800',
    paused: 'bg-gray-100 text-gray-800',
  };

  const statusIcons = {
    Pending: <Clock className='w-3 h-3' />,
    Approved: <CheckCircle2 className='w-3 h-3' />,
    Declined: <XCircle className='w-3 h-3' />,
    Consumed: <CheckCircle2 className='w-3 h-3' />,
    Paused: <PauseCircle className='w-3 h-3' />,
  };

  const formatDuration = (duration) => {
    if (!duration) return '--';
    return typeof duration === 'string' ? duration : `${duration} hours`;
  };

  const formatCurrency = (amount) => {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const handleRewardAdd = (project) => {
    setSelectedProject(project);
    setRewardAmount('');
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (reward) => {
    if (!reward || parseFloat(reward) <= 0) {
      alert('Please enter a valid reward amount.');
      return;
    }

    if (!selectedProject || !selectedProject.id || !selectedProject.userId) {
      alert('Project or User ID is missing.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/transactions/reward', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedProject.userId,
          amount: parseFloat(reward),
          transactionType: 'credit',
          projectId: selectedProject.id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      setIsModalOpen(false);
      setSelectedProject(null);
      setRewardAmount('');
      setProjectList((prev) =>
        prev.map((proj) =>
          proj.id === selectedProject.id
            ? {
                ...proj,
                reward: (
                  parseFloat(proj.reward || 0) + parseFloat(reward)
                ).toFixed(2),
              }
            : proj
        )
      );
    } catch (error) {
      alert(`❌ Failed to add reward: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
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
                    <span>Loading active projects..</span>
                  </div>
                </td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={6} className='py-10 text-center text-gray-500'>
                  No active project.
                </td>
              </tr>
            ) : (
              projectList.map((project, index) => (
                <tr key={`${project.id}-${index}`}>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.projectName || '--'}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.companyName || '--'}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.customerName || '--'}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {formatCurrency(project.projectBudget)}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {formatDuration(project.projectDuration)}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.computingPower || '--'}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {formatCurrency(project.securityDeposit)}
                  </td>
                  <td className='px-6 py-3 text-sm text-gray-600'>
                    {project.profitPercentage
                      ? `${project.profitPercentage}%`
                      : '--'}
                  </td>
                  <td className='px-6 py-2 whitespace-nowrap text-sm text-gray-700'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='text-green-600'>
                        ${parseFloat(project.reward || 0).toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleRewardAdd(project)}
                        className='px-2 py-1 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-md hover:bg-indigo-200 transition duration-150'
                      >
                        Add
                      </button>
                    </div>
                  </td>
                  <td className='px-6 py-2'>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                        statusStyles[project.status] ||
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statusIcons[project.status]}
                      {project.status || '--'}
                    </span>
                  </td>
                  <td className='px-6 py-3 whitespace-nowrap text-right text-sm font-medium'>
                    <button
                      className='text-indigo-600 hover:text-indigo-800 mr-4'
                      onClick={() => onView(project)}
                      aria-label='View project'
                    >
                      <ScanFace className='w-4 h-4' />
                    </button>
                    <button
                      className='text-red-600 hover:text-red-800'
                      onClick={() => onDelete(project.id)}
                      aria-label='Delete project'
                    >
                      <Trash2 className='w-4 h-4' />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <AddRewardModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        project={selectedProject || ''}
        loading={loading}
      />
    </div>
  );
}
