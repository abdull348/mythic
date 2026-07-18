'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '@/lib/redux/userSlice';
import {
  TrainingHeader,
  WelcomeCard,
  QuestionCard,
  SuccessModal,
} from '@/components/training';
import RequireAuth from '@/components/shared/RequireAuth';
import axios from 'axios';
import toast from 'react-hot-toast';

const TrainingScreen = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.user);
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [assessmentId, setAssessmentId] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [validationError, setValidationError] = useState('');
  const searchParams = useSearchParams();
  const assessmentIdFromURL = searchParams.get('assessmentId');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!user?.email) return;

    const fetchQuestions = async () => {
      try {
        const url = new URL(window.location.href);
        const assessmentIdFromUrl = url.searchParams.get('assessmentId');

        const res = await fetch(
          `/api/training${
            assessmentIdFromUrl ? `?assessmentId=${assessmentIdFromUrl}` : ''
          }`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user.email}`,
            },
          }
        );

        const data = await res.json();

        if (
          data?.error &&
          data.error.toLowerCase().includes('daily training limit')
        ) {
          toast.error(data.error);
          setTimeout(() => {
            router.push('/');
          }, 3000);
          return;
        }

        const selectedAssessment = Array.isArray(data) ? data[0] : data;

        if (!selectedAssessment || !selectedAssessment.questionIds?.length) {
          return;
        }

        setAssessmentId(selectedAssessment._id);
        setQuestions(selectedAssessment.questionIds);
        setAnswers(new Array(selectedAssessment.questionIds.length).fill(''));
        setTimeout(() => setCurrentStep(1), 3000);
      } catch (error) {
        console.error('Error fetching questions:', error);
      }
    };

    fetchQuestions();
    localStorage.setItem('isTrainingSkipped', 'false');
  }, [user?.email, router]);

  const handleAnswerChange = (value) => {
    const newAnswers = [...answers];
    newAnswers[currentStep - 1] = value;
    setAnswers(newAnswers);
    setValidationError('');
  };

  const handleNext = () => {
    if (!answers[currentStep - 1]) {
      setValidationError('Please provide an answer before proceeding');
      return;
    }
    setCurrentStep((prev) => prev + 1);
  };

  const handleSubmit = async () => {
    if (!answers[currentStep - 1]) {
      setValidationError('Please provide an answer before completing');
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedAnswers = questions.map((q, idx) => ({
        questionId: q._id,
        answer: answers[idx],
      }));

      const result = await axios.post(
        '/api/training/trainingAttempt',
        {
          assessmentId,
          answers: formattedAnswers,
        },
        {
          headers: {
            Authorization: `Bearer ${user.email}`,
          },
        }
      );

      if (result?.status === 200) {
        router.push('/');

        const res = await axios.get(`/api/user/get?userId=${user._id}`, {
          headers: {
            Authorization: `Bearer ${user.email}`,
          },
        });
        if (res?.data?.user) {
          dispatch(setUser({ token, user: res.data.user }));
        }

        setShowSuccess(true);
      }
    } catch (error) {
      console.error('Submit error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRedirect = () => {
    sessionStorage.setItem('defaultTab', 'account');
    router.push('/profile');
  };

  const handleSkip = () => router.push('/');

  return (
    <div className='flex-1 bg-gradient-to-b from-indigo-100 to-indigo-50'>
      <div className='min-h-[calc(100vh-64px-64px)] flex items-center justify-center px-2 sm:px-4'>
        <div className='w-full max-w-3xl mb-10'>
          <TrainingHeader
            userName={user?.name || 'User'}
            userLevel={user?.level || 'Beginner'}
            currentStep={currentStep}
            totalQuestions={questions.length}
          />

          <div className='flex-1 flex items-center justify-center py-0'>
            <div className='w-full max-w-3xl px-1 md:px-4'>
              {currentStep === 0 && <WelcomeCard />}

              {currentStep > 0 && currentStep <= questions.length && (
                <div translate='no'>
                  <QuestionCard
                    question={{
                      text: questions[currentStep - 1]?.text,
                      number: currentStep,
                      total: questions.length,
                      imageUrl: questions[currentStep - 1]?.imageUrl,
                      videoUrl: questions[currentStep - 1]?.videoUrl,
                    }}
                    placeholder={questions[currentStep - 1].placeholder}
                    answer={answers[currentStep - 1]}
                    isLastQuestion={currentStep === questions.length}
                    validationError={validationError}
                    onAnswerChange={handleAnswerChange}
                    onNext={handleNext}
                    onSubmit={handleSubmit}
                    onSkip={handleSkip}
                  />
                </div>
              )}
            </div>
          </div>

          {showSuccess && user?.trainingDone.length === 0 && (
            <SuccessModal
              userName={user.name}
              userLevel={user.level || 'Beginner'}
              onRedirect={handleRedirect}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default function TrainingPage() {
  return (
    <RequireAuth>
      <TrainingScreen />
    </RequireAuth>
  );
}
