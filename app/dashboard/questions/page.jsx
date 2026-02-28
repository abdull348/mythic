'use client';
import { useEffect, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import QuestionHeader from '@/components/dashboard/questions/questionHeader';
import QuestionTable from '@/components/dashboard/questions/questionTable';
import QuestionModal from '@/components/dashboard/questions/questionModal';

export default function QuestionManagement() {
  const [questions, setQuestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.user);

  const fetchQuestions = useCallback(async () => {
    if (!user?.email) return;

    try {
      const { data } = await axios.get(`/api/training/question`, {
        params: { email: user.email },
        headers: {
          Authorization: `Bearer ${user.email}`,
        },
      });

      const merged = Array.isArray(data)
        ? data
        : [
            ...(data.intern || []),
            ...(data.junior || []),
            ...(data.advanced || []),
            ...(data.senior || []),
            ...(data.expert || []),
          ];
      setQuestions(merged);
    } catch (error) {
      console.error('Failed to fetch questions', error);
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleAdd = () => {
    setCurrentQuestion(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleEdit = (questionObj) => {
    setCurrentQuestion(questionObj);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleSave = async (formData, isEdit) => {
    try {
      const endpoint = '/api/training/question';
      const method = isEdit ? 'PUT' : 'POST';

      const dataToSend = new FormData();

      if (formData._id) {
        dataToSend.append('questionId', formData._id);
      }

      dataToSend.append('text', formData.text);
      dataToSend.append('category', formData.category);

      if (formData.image) {
        dataToSend.append('image', formData.image);
      }

      if (formData.video) {
        dataToSend.append('video', formData.video);
      }

      await axios({
        method,
        url: endpoint,
        data: dataToSend,
        headers: {
          Authorization: `Bearer ${user.email}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      await fetchQuestions();
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Failed to save question');
    }
  };

  const handleDelete = async (questionId) => {
    toast((t) => (
      <div className='p-4 bg-white rounded-lg shadow-lg text-gray-800 w-[320px]'>
        <h4 className='font-semibold text-lg mb-1'>Are you sure?</h4>
        <p className='text-sm text-gray-600 mb-4'>
          Do you really want to delete this question?
        </p>
        <div className='flex justify-end space-x-3'>
          <button
            className='px-3 py-1.5 bg-gray-200 rounded-md text-sm text-gray-700 hover:bg-gray-300 transition'
            onClick={() => toast.dismiss(t.id)}
          >
            Cancel
          </button>

          <button
            className='px-3 py-1.5 bg-red-600 rounded-md text-sm text-white hover:bg-red-700 transition'
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await axios.delete('/api/training/question', {
                  data: { id: questionId },
                  headers: {
                    Authorization: `Bearer ${user.email}`,
                  },
                });

                toast.success('Question deleted successfully');

                await fetchQuestions();
              } catch (error) {
                toast.error(
                  error.response?.data?.message || 'Failed to delete question'
                );
              }
            }}
          >
            Yes, Delete
          </button>
        </div>
      </div>
    ));
  };

  const filteredQuestions = questions.filter(
    (q) =>
      q?.text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q?.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className='p-4 md:p-6'>
      <QuestionHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onAdd={handleAdd}
      />
      <QuestionTable
        questions={filteredQuestions}
        onEdit={handleEdit}
        onDelete={handleDelete}
        isLoading={loading}
      />
      <QuestionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        question={currentQuestion}
        onSave={handleSave}
        isEditing={isEditing}
      />
    </main>
  );
}
