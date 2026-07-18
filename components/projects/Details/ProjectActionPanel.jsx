import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { ChevronRight } from 'lucide-react';
import { TimeExtensionModal } from './TimeExtensionModal';
import { markProjectJoined } from '@/lib/util/client/projectVisibility';

export const ProjectActionPanel = ({ project }) => {
  const router = useRouter();
  const { user } = useSelector((state) => state.user);
  const [joinStatus, setJoinStatus] = useState('none');
  const [timeLeft, setTimeLeft] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [extensionRequest, setExtensionRequest] = useState({
    title: '',
    query: '',
  });
  const [joinProjectId, setJoinProjectId] = useState(null);
  const [timeExtension, setTimeExtension] = useState(null);

  const durationInSeconds = parseInt(project.duration || '0', 10) * 3600;
  const completeProjectStatus = async () => {
    try {
      const res = await fetch('/api/project-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          projectId: project._id,
          userId: user._id,
          status: 'completed',
        }),
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || 'Failed to update status');
      toast.success('Project marked as completed ✅');
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  useEffect(() => {
    const checkStatusAndCompleteIfExpired = async () => {
      if (!user || !project) return;

      try {
        const res = await fetch(
          `/api/project-status?userId=${user._id}&projectId=${project._id}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user.email}`,
            },
          }
        );

        const data = await res.json();

        if (data.joinProjectId) setJoinProjectId(data.joinProjectId);

        if (data.timeExtension) {
          setTimeExtension(data.timeExtension);
        }

        if (data.status === 'approved') {
          const approvedAt = new Date(data.approvedAt);
          const now = new Date();

          let durationInSeconds = parseInt(project.duration || '0', 10) * 3600;

          if (data.timeExtension && data.timeExtension.status === 'approved') {
            const extensionInSeconds =
              parseInt(data.timeExtension.hours || '0', 10) * 3600 +
              parseInt(data.timeExtension.minutes || '0', 10) * 60;

            if (data.timeExtension.type === 'increase') {
              durationInSeconds += extensionInSeconds;
            } else if (data.timeExtension.type === 'decrease') {
              durationInSeconds -= extensionInSeconds;
            }
          }

          const endTime = new Date(
            approvedAt.getTime() + durationInSeconds * 1000
          );
          const diffInSeconds = Math.floor((endTime - now) / 1000);
          const finalTimeLeft = diffInSeconds > 0 ? diffInSeconds : 0;

          setTimeLeft(finalTimeLeft);

          if (finalTimeLeft > 0) {
            setJoinStatus('approved');
          } else {
            if (data.status !== 'completed') {
              await completeProjectStatus();
            }
            setJoinStatus('none');
          }
        } else if (data.status === 'pending') {
          setJoinStatus('pending');
        } else {
          setJoinStatus('none');
        }
      } catch (error) {
        console.error('Failed to check status:', error);
      }
    };

    checkStatusAndCompleteIfExpired();
  }, [user, project]);

  useEffect(() => {
    let timer;
    if (joinStatus === 'approved' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          const updatedTime = prev - 1;
          if (updatedTime <= 0) {
            clearInterval(timer);
            toast('Project time completed!', { icon: '⏰' });
            setJoinStatus('none');
            completeProjectStatus();

            return 0;
          }
          return updatedTime;
        });
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [joinStatus, timeLeft]);

  const handleJoinProject = async () => {
    if (!user) {
      router.push('/signin');
      return;
    }

    if (!project) {
      toast.error('Missing project information');
      return;
    }

    try {
      const response = await fetch('/api/join-project', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          projectId: project._id,
          userId: user._id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to join project');
      }

      markProjectJoined(user.level);

      toast.success(`Join request sent for ${project.companyName} project!`);
      setJoinStatus('pending');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}h ${m}m ${s}s`;
  };

  const copyLink = (link) => {
    navigator.clipboard.writeText(link);
    toast.success('Link copied to clipboard!');
  };

  const handleExtensionSubmit = (e) => {
    e.preventDefault();
    toast.success('Time extension request submitted!');
    setIsModalOpen(false);
    setExtensionRequest({ title: '', query: '' });
  };

  return (
    <div className='w-full bg-indigo-50 rounded-lg shadow-md p-3 md:p-8 mb-8'>
      <div className='flex flex-col md:flex-row justify-between items-start md:items-center gap-6'>
        <div className='flex-1'>
          <div className='flex flex-col sm:flex-row items-start sm:items-center gap-4'>
            <button
              onClick={handleJoinProject}
              disabled={joinStatus !== 'none'}
              className={`px-6 py-3 rounded-lg font-medium ${
                joinStatus !== 'none'
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {joinStatus === 'none' && timeLeft > 0
                ? 'Join Project'
                : joinStatus === 'pending'
                ? 'Request Pending'
                : 'Project Joined'}
            </button>

            {joinStatus === 'pending' && (
              <span className='bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium'>
                Awaiting Approval
              </span>
            )}

            {joinStatus === 'approved' && timeLeft > 0 && (
              <div className='bg-blue-50 rounded-lg mt-2'>
                <p className='text-blue-700 font-medium'>
                  Time Remaining: {formatTime(timeLeft)}
                </p>
                {timeExtension?.status === 'approved' && (
                  <p className='text-sm text-gray-600 mt-1'>
                    {timeExtension.type === 'increase' ? 'Extended' : 'Reduced'}{' '}
                    by: {timeExtension.hours}h {timeExtension.minutes}m
                  </p>
                )}
              </div>
            )}
          </div>

          <div className='flex gap-4 mt-3 ml-2'>
            <a
              href={project.whatsappLink || 'https://wa.me/default'}
              rel='noopener noreferrer'
              className='p-2 rounded-full hover:bg-[#25D366]/10 transition-colors'
              aria-label='WhatsApp Group'
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='32'
                height='32'
                viewBox='0 0 24 24'
              >
                <path
                  fill='#25D366'
                  d='M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335 .157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'
                />
              </svg>
            </a>

            <a
              href={project.telegramLink || 'https://t.me/group-link'}
              rel='noopener noreferrer'
              className='p-2 rounded-full hover:bg-[#0088CC]/10 transition-colors'
              aria-label='Telegram Group'
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='32'
                height='32'
                viewBox='0 0 24 24'
              >
                <path
                  fill='#0088CC'
                  d='M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.14-.26.26-.534.26l.213-3.053 5.56-5.022c.24-.213-.054-.334-.373-.12l-6.87 4.326-2.96-.924c-.64-.203-.658-.64.135-.954l11.57-4.46c.538-.196 1.006.128.832.941z'
                />
              </svg>
            </a>
          </div>
        </div>

        <div className='flex flex-col md:items-end items-start'>
          <button
            onClick={() => setIsModalOpen(true)}
            className='text-blue-600 hover:text-blue-700 font-medium flex items-center'
          >
            <span>Request to Extend Time</span>
            <ChevronRight className='ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform' />
          </button>
          <p className='text-gray-500 text-sm mt-1 text-right max-w-xs'>
            Need more time? Submit request.
          </p>
        </div>
      </div>

      <TimeExtensionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        request={extensionRequest}
        setRequest={setExtensionRequest}
        joinProjectId={joinProjectId}
        user={user}
        onSuccess={() => {
          setIsModalOpen(false);
          setExtensionRequest({ type: 'increase', hours: '', minutes: '' });
          toast.success('Time extension request submitted!');
        }}
      />
    </div>
  );
};
