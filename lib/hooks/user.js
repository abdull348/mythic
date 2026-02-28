import { useDispatch, useSelector } from 'react-redux';
import { updateTrainings, updateWalletBalance } from '@/lib/redux/userSlice';

const useRefreshUserStats = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);

  const refresh = async () => {
    try {
      const res = await fetch('/api/user/details', {
        headers: {
          Authorization: `Bearer ${user?.email || ''}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch user stats');
      const data = await res.json();

      dispatch(updateTrainings({
        total: data.totalTrainingsCompleted || 0,
        required: data.requiredTrainings || 0,
      }));

      dispatch(updateWalletBalance(data.walletBalance || 0));
    } catch (err) {
      console.error('Error refreshing user stats:', err);
    }
  };

  return refresh;
};

export default useRefreshUserStats;
