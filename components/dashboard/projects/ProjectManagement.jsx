import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import ProjectHeader from './ProjectHeader';
import ProjectTable from './ProjectTable';
import ProjectModal from './ProjectModal';
import AvailableProjectTable from './AvailableProjectTable';
import ProjectCreateModal from './ProjectCreateModal';
import TimeRequestTable from './TimeRequestTable';

export default function ProjectManagement() {
  const [joinedProjects, setJoinedProjects] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
  const { user } = useSelector((state) => state.user);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('/api/project', {
          headers: { Authorization: `Bearer ${user.email}` },
        });
        if (!res.ok) throw new Error('Failed to fetch projects');
        const data = await res.json();

        const formattedProjects = data.map((project) => ({
          id: project._id || project.id,
          companyName: project.companyName || 'N/A',
          projectLevel: project.projectLevel || '--',
          customerEmail: project.customerEmail || 'N/A',
          reward: project.reward,
          projectName: project.projectName,
          computingPower: `${project.computingPower}`,
          duration: project.duration || project.projectDuration,
          status: project.status || 'Pending',
          endTime: project.endTime || null,
          paymentMethod: project.paymentMethod || 'N/A',
          budget: project.budget || 0,
          profitPercentage: project.profitPercentage || 0,
          securityDeposit: project.securityDeposit || 0,
          imageUrl: project.imageUrl || '/gpu.webp',
          demandRepresentative: project.demandRepresentative || null,
          executiveRepresentative: project.executiveRepresentative || null,
          gpuProvider: project.gpuProvider || null,
          platform: project.platform || null,
          description: project.description || null,
          telegramLink: project.telegramLink,
          whatsappLink: project.whatsappLink,
        }));

        setProjects(formattedProjects);
        setAvailableProjects(formattedProjects);
      } catch (error) {
        toast.error('Failed to load projects');
      } finally {
        setLoading(false);
      }
    }

    if (user?.email) {
      fetchProjects();
    }
  }, [user?.email]);

  useEffect(() => {
    async function fetchJoinedProjects() {
      try {
        const res = await fetch('/api/join-project', {
          headers: {
            Authorization: `Bearer ${user.email}`,
          },
        });
        if (!res.ok) throw new Error('Failed to fetch joined projects');
        const data = await res.json();

        const formatted = data
          .filter((item) => item.projectId)
          .map((item) => ({
            id: item.projectId._id,
            projectName: item.projectId.projectName,
            reward: item.reward,
            companyName: item.projectId.companyName || '--',
            customerName: item.userId?.name || 'N/A',
            userId: item.userId?._id || 'N/A',
            projectBudget: item.projectId.budget,
            projectDuration: item.projectId.duration,
            computingPower: item.projectId.computingPower + ' TOPS',
            securityDeposit: item.projectId.securityDeposit,
            profitPercentage: item.projectId.profitPercentage,
            status: item.status,
            projectJoinId: item._id,
          }));

        setJoinedProjects(formatted);
      } catch (error) {
        toast.error('Failed to load joined projects');
      } finally {
        setLoading(false);
      }
    }

    if (user?.email) {
      fetchJoinedProjects();
    }
  }, [user?.email]);

  const handleView = (gpu) => {
    setSelectedProject(gpu);
    setIsModalOpen(true);
  };

  const handleApprove = async (projectId, userId, projectJoinId) => {
    try {
      const res = await fetch('/api/project-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          projectId,
          userId,
          projectJoinId,
          status: 'approved',
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to approve');
      }

      const data = await res.json();
      toast.success('Project approved successfully!');

      setJoinedProjects((prev) =>
        prev.map((project) =>
          project.id === projectId && project.userId === userId
            ? { ...project, status: 'Approved' }
            : project
        )
      );
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDecline = async (projectId, userId) => {
    try {
      const res = await fetch('/api/project-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({ projectId, userId, status: 'declined' }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to decline');
      }

      const data = await res.json();
      toast.success('Project declined successfully!');

      setJoinedProjects((prev) =>
        prev.map((project) =>
          project.id === projectId
            ? { ...project, status: 'Declined' }
            : project
        )
      );
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateProject = (newProject) => {
    if (projectToEdit) {
      setAvailableProjects(
        availableProjects.map((project) =>
          project.id === projectToEdit.id ? newProject : project
        )
      );
      toast.success(`Project ${newProject.projectName} updated successfully!`);
    } else {
      setAvailableProjects([
        ...availableProjects,
        {
          ...newProject,
          id: Date.now(),
        },
      ]);
      toast.success(`Project ${newProject.projectName} added successfully!`);
    }
    setIsCreateModalOpen(false);
    setProjectToEdit(null);
  };

  const handleEditProject = (project) => {
    setProjectToEdit(project);
    setIsCreateModalOpen(true);
  };

  const handleDelete = (id) => {
    setProjects(projects.filter((project) => project.id !== id));
  };

  const handleDeleteAvailableProject = async (id) => {
    try {
      const res = await fetch(`/api/project?id=${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${user.email}`,
        },
      });

      if (!res.ok) {
        const error = await res.json();
        alert(`Failed to delete project: ${error.error || 'Unknown error'}`);
        return;
      }

      setAvailableProjects((prevProjects) =>
        prevProjects.filter((project) => project.id !== id)
      );

      alert('Project deleted successfully');
    } catch (err) {
      alert('An unexpected error occurred. Please try again.');
    }
  };

  const filteredProjects = projects.filter(
    (project) =>
      project.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.computingPower.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className='p-4 md:p-6'>
      <ProjectHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onCreate={() => setIsCreateModalOpen(true)}
      />

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Available Projects
        </h2>
        <AvailableProjectTable
          projects={availableProjects}
          onDelete={handleDeleteAvailableProject}
          onEdit={handleEditProject}
          isLoading={loading}
        />
      </div>

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Active Projects Orders
        </h2>
        <ProjectTable
          projects={joinedProjects}
          onView={handleView}
          onDelete={handleDelete}
          isLoading={loading}
        />
      </div>

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Time Extension Requests
        </h2>
        <TimeRequestTable isLoading={loading} />
      </div>

      <ProjectCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setProjectToEdit(null);
        }}
        onCreate={handleCreateProject}
        projectToEdit={projectToEdit}
      />

      <ProjectModal
        isOpen={isModalOpen}
        userId={selectedProject?.userId._id}
        onClose={() => setIsModalOpen(false)}
        project={selectedProject}
        onApprove={handleApprove}
        onDecline={handleDecline}
      />
    </div>
  );
}
