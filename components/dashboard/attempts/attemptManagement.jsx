import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import axios from 'axios';
import AttemptHeader from './attemptHeader';
import AttemptTable from './attemptTable';
import AttemptViewModal from './attemptViewModal';
import RewardModal from './rewardModal';

export default function AttemptsManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isRewardOpen, setIsRewardOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.user);

  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');

  const fetchAttempts = async () => {
    try {
      const url = userId
        ? `/api/training/trainingAttempt?userId=${userId}`
        : `/api/training/trainingAttempt`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`API Error: ${response.status} - ${text}`);
      }

      const result = await response.json();
      const attemptsArray = result?.attempts || [];

      const formatted = attemptsArray.map((attempt) => ({
        id: attempt._id,
        title: attempt.assessmentId?.title ?? 'Untitled Assessment',
        performedBy: attempt.userId?.name ?? 'Unknown User',
        merchantName: attempt?.merchantName ?? 'No Merchant',
        adminName: attempt?.adminName ?? 'Unknown Admin',
        totalQuestions: Array.isArray(attempt.answers)
          ? attempt.answers.length
          : 0,
        questions: (attempt.answers || []).map((ans) => ({
          question: ans.questionId?.text ?? 'Unknown Question',
          answer: ans.answer ?? 'No Answer',
          imageUrl: ans.questionId?.imageUrl || null,
        })),
        status: attempt.rewardStatus ?? 'unknown',
        reward: attempt.reward ?? 0,
        totalMarks: attempt.totalMarks ?? 0,
        submittedAt: attempt.submittedAt ?? null,
        level: attempt?.userId?.level || attempt?.assessmentId?.category,
      }));

      setAttempts(formatted);
    } catch (error) {
      console.error('Error fetching attempts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttempts();
  }, []);

  const handleView = (attempt) => {
    setSelectedAttempt(attempt);
    setIsViewOpen(true);
  };

  const handleApprove = () => {
    setIsViewOpen(false);
    setIsRewardOpen(true);
  };

  const handleRewardSubmit = async ({ amount, type }) => {
    try {
      await axios.post(
        '/api/training/trainingAttempt/review',
        {
          attemptId: selectedAttempt.id,
          action: 'approve',
          reward: amount,
          rewardType: type,
        },
        {
          headers: {
            Authorization: `Bearer ${user.email}`,
          },
        }
      );

      setIsRewardOpen(false);
      fetchAttempts();

      toast.success(
        `User has been rewarded ${
          type === 'coins' ? amount + ' coins' : '$' + amount + ' USDT'
        }`
      );
    } catch (error) {
      toast.error('Failed to assign reward');
    }
  };

  const handleDecline = async () => {
    if (!selectedAttempt) return;

    try {
      await axios.post(
        '/api/training/trainingAttempt/review',
        {
          attemptId: selectedAttempt.id,
          action: 'declined',
        },
        {
          headers: {
            Authorization: `Bearer ${user.email}`,
          },
        }
      );

      toast.success('Attempt has been declined');
      setIsViewOpen(false);
      fetchAttempts();
    } catch (error) {
      toast.error('Failed to decline attempt');
    }
  };

  return (
    <div className='p-4 md:p-6'>
      <AttemptHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <AttemptTable
        data={attempts.filter((item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase())
        )}
        onView={handleView}
        isLoading={loading}
      />

      <AttemptViewModal
        isOpen={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        attempt={selectedAttempt}
        onApprove={handleApprove}
        onDecline={handleDecline}
      />

      <RewardModal
        isOpen={isRewardOpen}
        onClose={() => setIsRewardOpen(false)}
        onSubmit={handleRewardSubmit}
      />
    </div>
  );
}
