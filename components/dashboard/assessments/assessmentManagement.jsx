import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import AssessmentHeader from './assessmentHeader';
import AssessmentTable from './assessmentTable';
import AssessmentModal from './assesmentModal';
import AssessmentViewModal from './assessmentViewModal';
import SetLimitModal from './LimitAssessmentModal';
import LimitsTable from './LimitAssessmentsTable';

export default function AssessmentManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [assessments, setAssessments] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const { user } = useSelector((state) => state.user);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [limits, setLimits] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);

  useEffect(() => {
    fetchAssessments();
    fetchQuestions();
    fetchAssignedAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const res = await fetch('/api/training', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email || 'zedadam38@gmail.com'}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch assessments');
      const data = await res.json();
      setAssessments(data);
    } catch (err) {
      console.error('Error fetching assessments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async () => {
    try {
      const res = await axios.get(
        `/api/training/question?email=${user?.email}`
      );
      const data = res.data;
      const allQuestions = Array.isArray(data)
        ? data
        : [
            ...(data.intern || []),
            ...(data.junior || []),
            ...(data.advanced || []),
            ...(data.senior || []),
            ...(data.expert || []),
            ...(data.master || []),
          ];
      setQuestions(allQuestions);
    } catch (err) {
      console.error('Error fetching questions:', err);
    }
  };

  const fetchAssignedAssessments = async () => {
    try {
      const res = await fetch('/api/training/level-config', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email || 'zedadam38@gmail.com'}`,
        },
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();
      setLimits(data || []);
    } catch (err) {
      console.error('Error fetching assigned assessments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAssessment = async (newAssessment) => {
    try {
      const method = editMode ? 'PATCH' : 'POST';
      const res = await fetch('/api/training', {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email || 'zedadam38@gmail.com'}`,
        },
        body: JSON.stringify(newAssessment),
      });

      if (!res.ok) throw new Error('Failed to save assessment');

      const savedAssessment = await res.json();
      fetchAssessments();
      setModalOpen(false);
    } catch (error) {
      console.error('Error while saving assessment:', error);
    }
  };

  const handleDeleteAssessment = async (id) => {
    try {
      await axios.delete('/api/training', {
        data: { id },
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email || 'zedadam38@gmail.com'}`,
        },
      });
      toast.success('Assessment deleted');
      setAssessments((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      console.error('Error deleting assessment:', error);
    }
  };

  const handleAddLimit = () => {
    setEditingIndex(null);
    setIsModalOpen(true);
  };

  const handleEditLimit = (limit, index) => {
    setEditingIndex(index);
    setIsModalOpen(true);
  };

  const handleDeleteLimit = (index) => {
    setLimits((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveLimit = (data) => {
    const levelExists = limits.some((limit) => limit.level === data.level);

    if (editingIndex === null && levelExists) {
      alert(
        'This user level already has a limit set. Please choose a different level.'
      );
      return;
    }

    if (editingIndex !== null) {
      const originalLevel = limits[editingIndex].level;
      if (data.level !== originalLevel && levelExists) {
        alert(
          'Another entry already exists for the selected level. Please choose a different level.'
        );
        return;
      }

      const updatedLimits = [...limits];
      updatedLimits[editingIndex] = data;
      setLimits(updatedLimits);
    } else {
      setLimits([...limits, data]);
    }

    setIsModalOpen(false);
  };

  return (
    <div className='p-4 md:p-6'>
      <AssessmentHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onAdd={() => {
          setEditMode(false);
          setEditingAssessment(null);
          setModalOpen(true);
        }}
        onAssign={handleAddLimit}
      />
      <div className='space-y-6'>
        <div>
          <h2 className='text-lg font-semibold p-4 text-gray-700'>
            Assessments Limits
          </h2>
          <LimitsTable
            limits={limits}
            onEdit={handleEditLimit}
            onDelete={handleDeleteLimit}
            isLoading={loading}
          />
        </div>
        <div>
          <h2 className='text-lg font-semibold p-4 text-gray-700'>
            All Created Assessments
          </h2>
          <AssessmentTable
            data={assessments.filter((a) =>
              a.title.toLowerCase().includes(searchQuery.toLowerCase())
            )}
            onView={(assessment) => {
              setSelectedAssessment(assessment);
              setViewModalOpen(true);
            }}
            onEdit={(assessment) => {
              setEditingAssessment(assessment);
              setEditMode(true);
              setModalOpen(true);
            }}
            onDelete={handleDeleteAssessment}
            isLoading={loading}
          />
        </div>
      </div>

      <SetLimitModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveLimit}
        existingData={editingIndex !== null ? limits[editingIndex] : null}
      />

      <AssessmentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveAssessment}
        questions={questions}
        editing={editMode}
        existingAssessment={editingAssessment}
      />

      <AssessmentViewModal
        isView={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        assessment={selectedAssessment}
      />
    </div>
  );
}
