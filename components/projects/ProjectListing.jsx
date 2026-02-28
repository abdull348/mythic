import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { ProjectCard } from './ProjectCard';

export default function ProjectListing() {
  const { user } = useSelector((state) => state.user);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch('/api/project', {
          headers: { Authorization: `Bearer ${user?.email}` },
        });

        if (!res.ok) throw new Error('Failed to fetch projects');

        const data = await res.json();

        const formattedProjects = data.map((project) => ({
          id: project._id || project.id,
          slug:
            project.projectName
              ?.toLowerCase()
              .replace(/\s+/g, '-')
              .replace(/[^\w-]+/g, '') || 'project',
          company: project.companyName || 'Unknown Company',
          brand: project.projectName || 'Untitled',
          computingPower: `${project.computingPower || 0} TOPS`,
          duration: `${project.duration || 0} hours`,
          budget: `${project.budget || 0} $`,
          imageUrl: project.imageUrl || '/gpu.webp',
        }));

        setProjects(formattedProjects);
      } catch (error) {
        toast.error('Failed to load projects');
      }
    }

    if (user?.email) {
      fetchProjects();
    }
  }, [user?.email]);

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-0 md:p-5'>
      {projects.map((project) => (
        <Link href={`/projects/${project.id}`} key={project.id}>
          <ProjectCard
            company={project.company}
            brand={project.brand}
            duration={project.duration}
            budget={project.budget}
            computingPower={project.computingPower}
            imageUrl={project.imageUrl}
          />
        </Link>
      ))}
    </div>
  );
}
