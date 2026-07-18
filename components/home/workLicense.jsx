import axios from 'axios';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { setUser } from '@/lib/redux/userSlice';
import {
  ChevronRight,
  Star,
  CheckCircle,
  Zap,
  Award,
  BrainCircuit,
} from 'lucide-react';
import { refreshUserData } from '@/lib/redux/userThunks';
import { hasJoinedProject } from '@/lib/util/client/projectVisibility';

const TrainingProgress = () => {
  const [showBox, setShowBox] = useState(false);
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.user);
  const [tasks, setTasks] = useState([]);
  const router = useRouter();
  const completedTasks = tasks.filter((task) => task.completed).length;
  const progressPercentage = (completedTasks / tasks.length) * 100;
  const isLoading = tasks.length === 0;
  let [isTrainingSkipped, setIsTrainingSkipped] = useState(false);
  let [isAccouontSetupSkiped, setIsAccouontSetupSkiped] = useState(false);

  const levelMap = {
    intern: { number: 1, label: 'Basic Access' },
    junior: { number: 2, label: 'Junior Access' },
    senior: { number: 3, label: 'Senior Access' },
    advance: { number: 4, label: 'Advanced Access' },
    expert: { number: 5, label: 'Expert Access' },
    master: { number: 6, label: 'Master Access' },
  };

  const userLevel = user?.level || 'intern';

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await axios.get(`/api/user?id=${user._id}`);
        if (res?.data?.user) {
          console.log('user', res.data.user);
        }
      } catch (error) {
        console.error('Failed to fetch user:', error);
      }
    }
    if (user?._id) {
      fetchUser();
    }
  }, [user?._id]);

  useEffect(() => {
    async function fetchTrainingStatus() {
      try {
        const res = await fetch('/api/training', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
            count: '1',
          },
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          const mappedTasks = data.map((item) => ({
            id: item._id,
            title: item.title,
            completed: item.isCompleted,
          }));
          setTasks(mappedTasks);
        }
      } catch (error) {
        console.error('Failed to fetch training status:', error);
      }
    }

    if (user?.email) {
      fetchTrainingStatus();
    }

    const skipedTrainingStatus = localStorage.getItem('isTrainingSkipped');
    const skipedAccountSetupuStatus = localStorage.getItem(
      'isAccouontSetupSkiped'
    );
    setIsTrainingSkipped(skipedTrainingStatus === 'true');
    setIsAccouontSetupSkiped(skipedAccountSetupuStatus === 'true');
  }, [user]);

  useEffect(() => {
    async function fetchAccountDetails() {
      try {
        const res = await fetch('/api/account-detail', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });
        const data = await res.json();
        if (Array.isArray(data) && data.length === 0) {
          setIsAccouontSetupSkiped(true);
          localStorage.setItem('isAccouontSetupSkiped', 'true');
        } else {
          setIsAccouontSetupSkiped(false);
          localStorage.setItem('isAccouontSetupSkiped', 'false');
        }
      } catch (error) {
        console.error('Failed to fetch account details:', error);
      }
    }

    if (user?.email) {
      fetchAccountDetails();
    }
  }, [user]);

  useEffect(() => {
    if (user?.email) {
      dispatch(refreshUserData());
    }
  }, []);

  useEffect(() => {
    if (!user || !user.level) return;
    const level = user.level;
    if (level !== 'intern' && !hasJoinedProject(level)) {
      setShowBox(true);
    }
  }, [user]);

  const handleRedirect = () => {
    sessionStorage.setItem('defaultTab', 'account');
    router.push('/profile');
  };

  return (
    <section className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      <div className='bg-white rounded-2xl shadow-md p-3 md:p-8'>
        <div className='flex flex-col lg:flex-row gap-8'>
          <div className='lg:w-2/5'>
            <div className='bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-3 md:p-6 h-full'>
              <h2 className='text-2xl font-bold text-gray-800 mb-4'>
                Unlock Your Potential
              </h2>
              <p className='text-gray-600 mb-6'>
                Complete phased training to unlock broader access to AI
                technologies, and profit-making opportunities.
              </p>

              <div className='space-y-4 mb-6'>
                <div className='flex items-start gap-3'>
                  <div className='bg-amber-100 p-2 rounded-lg'>
                    <Star className='h-5 w-5 text-amber-600' />
                  </div>
                  <div>
                    <h4 className='font-medium text-gray-800'>Rewards</h4>
                    <p className='text-sm text-gray-500'>
                      Earn rewards and level up your role
                    </p>
                  </div>
                </div>

                <div className='flex items-start gap-3'>
                  <div className='bg-blue-100 p-2 rounded-lg'>
                    <Zap className='h-5 w-5 text-blue-600' />
                  </div>
                  <div>
                    <h4 className='font-medium text-gray-800'>GPU Access</h4>
                    <p className='text-sm text-gray-500'>
                      High-tier GPU rentals for special opportunities
                    </p>
                  </div>
                </div>

                <div className='flex items-start gap-3'>
                  <div className='bg-purple-100 p-2 rounded-lg'>
                    <BrainCircuit className='h-5 w-5 text-purple-600' />
                  </div>
                  <div>
                    <h4 className='font-medium text-gray-800'>
                      AI-driven Trading Access
                    </h4>
                    <p className='text-sm text-gray-500'>
                      Gain access to AI-driven automated trading models
                    </p>
                  </div>
                </div>
              </div>

              <div className='space-y-3'>
                {isTrainingSkipped && (
                  <div className='bg-white p-4 rounded-xl border-l-4 border-orange-500 shadow-sm'>
                    <div className='flex items-start gap-3'>
                      <div className='text-orange-500'>
                        <Star className='h-5 w-5' />
                      </div>
                      <div>
                        <h4 className='font-medium text-gray-800'>
                          Training Incomplete
                        </h4>
                        <p className='text-sm text-gray-500 mt-1'>
                          <Link
                            href='/training'
                            className='text-blue-600 hover:underline'
                          >
                            Resume training
                          </Link>{' '}
                          to unlock full platform access.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {isAccouontSetupSkiped && (
                  <div className='bg-white p-4 rounded-xl border-l-4 border-green-500 shadow-sm'>
                    <div className='flex items-start gap-3'>
                      <div className='text-green-500'>
                        <CheckCircle className='h-5 w-5' />
                      </div>
                      <div>
                        <h4 className='font-medium text-gray-800'>
                          Payment Setup
                        </h4>
                        <p className='text-sm text-gray-500 mt-1'>
                          <button
                            onClick={handleRedirect}
                            className='text-blue-600 hover:underline'
                          >
                            Add payment method
                          </button>{' '}
                          to start earning.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {showBox && (
                  <div className='bg-white p-4 rounded-xl border-l-4 border-blue-500 shadow-sm'>
                    <div className='flex items-start gap-3'>
                      <div className='text-blue-500'>
                        <Award className='h-5 w-5' />
                      </div>
                      <div>
                        <h4 className='font-medium text-gray-800'>
                          New Project Available
                        </h4>
                        <p className='text-sm text-gray-500 mt-1'>
                          <Link
                            href='/projects'
                            className='text-blue-600 hover:underline'
                          >
                            Check it out
                          </Link>{' '}
                          and earn rewards.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className='lg:w-3/5'>
            <div className='bg-white border-0 sm:border md:border-gray-300 rounded-2xl p-2 sm:p-6 md:p-10 h-full'>
              <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6'>
                <div className='flex items-center gap-3'>
                  <div className='bg-blue-100 p-3 rounded-lg'>
                    <Star className='h-5 w-5 text-blue-600' />
                  </div>
                  <div>
                    <h3 className='text-base sm:text-lg font-semibold text-gray-800 mb-1'>
                      Training Progress
                    </h3>
                    <div className='flex items-center gap-2'>
                      <span className='text-xs font-medium px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full'>
                        Level {levelMap[userLevel]?.number}
                      </span>
                      <span className='text-xs text-gray-500'>
                        {levelMap[userLevel]?.label}
                      </span>
                    </div>
                  </div>
                </div>
                <div className='text-sm font-medium text-blue-600'>
                  {completedTasks}/{tasks.length} completed
                </div>
              </div>

              <div className='mb-6'>
                <div className='flex justify-between text-xs text-gray-500 mb-1'>
                  <span>Progress</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <div className='w-full bg-gray-200 rounded-full h-2.5'>
                  <div
                    className='bg-gradient-to-r from-blue-500 to-indigo-600 h-2.5 rounded-full'
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              <div className='flex flex-col sm:flex-row gap-3'>
                <Link
                  href='/training'
                  className='flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-normal py-1.5 sm:py-2 px-4 sm:px-6 text-sm sm:text-base rounded-full flex items-center justify-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md'
                >
                  Continue Training
                  <ChevronRight className='h-4 w-4' />
                </Link>
                <Link
                  href='/profile'
                  className='flex-1 border border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-1.5 sm:py-2 px-4 sm:px-6 text-sm sm:text-base rounded-full flex items-center justify-center gap-2 transition-all duration-200 shadow-sm hover:shadow-md'
                >
                  View Rewards
                  <Award className='h-4 w-4' />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrainingProgress;
