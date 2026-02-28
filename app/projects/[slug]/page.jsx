'use client';
import { useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { Breadcrumbs } from '@/components/projects/Details/BreadCrumb';
import { ProjectHeader } from '@/components/projects/Details/ProjectHeader';
import { ProjectDetails } from '@/components/projects/Details/ProjectDetails';
import { ProjectSidebar } from '@/components/projects/Details/ProjectSidebar';
import { ProjectActionPanel } from '@/components/projects/Details/ProjectActionPanel';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const { user } = useSelector((state) => state.user);

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`/api/project?id=${slug}`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user?.email}`,
          },
          cache: 'no-store',
        });

        if (!res.ok) throw new Error('Project not found');
        const data = await res.json();
        setProject(data);
      } catch (err) {
        setError('Project not found or an error occurred.');
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchProject();
  }, [slug]);

  if (loading) {
    return <div className='text-center py-20'>Loading...</div>;
  }

  if (error || !project) {
    return (
      <div className='text-center py-20'>
        <h1 className='text-2xl font-bold text-red-500'>Project Not Found</h1>
        <p className='mt-4'>{error}</p>
        <a
          href='/projects'
          className='mt-6 inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
        >
          Back to Projects
        </a>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs project={project} />
      <div className='grid max-w-7xl p-5 grid-cols-1 lg:grid-cols-3 gap-8 mt-6 mx-auto'>
        <div className='lg:col-span-2'>
          <ProjectHeader project={project} />
          <ProjectDetails project={project} />
        </div>
        <div className='lg:col-span-1 mt-0 md:mt-26'>
          <ProjectSidebar project={project} />
        </div>
      </div>
      <div className='max-w-7xl p-5 mx-auto mb-5'>
        <ProjectActionPanel project={project} />
      </div>
    </div>
  );
}
