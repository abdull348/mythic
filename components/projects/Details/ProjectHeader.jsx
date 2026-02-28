export const ProjectHeader = ({ project }) => {
  return (
    <div className='flex p-2 md:p-5 flex-col md:flex-row justify-between items-start md:items-center gap-4'>
      <div>
        <h1 className='text-2xl font-bold text-gray-800'>
          {project.projectName}
        </h1>
        <p className='text-gray-600'>{project.companyName}</p>
      </div>
      <img
        src={project.imageUrl}
        alt={`${project.company} flag`}
        className='w-16 h-16 object-contain'
      />
    </div>
  );
};
