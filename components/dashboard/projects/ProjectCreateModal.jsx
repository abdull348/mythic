import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { X } from 'lucide-react';
import ImageUploader from '@/components/shared/ImageUploader';

const financialRoles = [
  {
    id: 'demandSide',
    title: 'Demand Representative ',
    fields: [
      { id: 'name', label: 'Name', type: 'text' },
      {
        id: 'percentage',
        label: 'Percentage',
        type: 'text',
        defaultValue: '100%',
      },
    ],
  },
  {
    id: 'executiveSide',
    title: 'Executive Representative ',
    fields: [
      { id: 'name', label: 'Name', type: 'text' },
      {
        id: 'percentage',
        label: 'Percentage',
        type: 'text',
        defaultValue: '40%',
      },
    ],
  },
  {
    id: 'gpuProvider',
    title: 'GPU Provider',
    fields: [
      { id: 'name', label: 'Name', type: 'text' },
      {
        id: 'percentage',
        label: 'Percentage',
        type: 'text',
        defaultValue: '40%',
      },
    ],
  },
  {
    id: 'platform',
    title: 'Platform',
    fields: [
      { id: 'name', label: 'Name', type: 'text' },
      {
        id: 'percentage',
        label: 'Percentage',
        type: 'text',
        defaultValue: '20%',
      },
    ],
  },
];

const projectFields = [
  [
    { id: 'projectName', label: 'Project Name', type: 'text', required: true },
    { id: 'companyName', label: 'Company Name', type: 'text', required: true },
  ],
  [
    {
      id: 'computingPower',
      label: 'Computing Power',
      type: 'text',
      required: true,
    },
    {
      id: 'projectDuration',
      label: 'Project Duration',
      type: 'text',
      required: true,
    },
  ],
  [
    {
      id: 'projectlevel',
      label: 'Project Level',
      type: 'select',
      required: true,
      options: [
        { value: '', label: 'Select Level' },
        { value: 'intern', label: 'Intern' },
        { value: 'junior', label: 'Junior' },
        { value: 'advanced', label: 'Advanced' },
        { value: 'senior', label: 'Senior' },
        { value: 'expert', label: 'Expert' },
        { value: 'master', label: 'master' },
      ],
    },
  ],
];

export default function ProjectCreateModal({
  isOpen,
  onClose,
  onCreate,
  projectToEdit,
}) {
  const { user } = useSelector((state) => state.user);

  const isEditMode = !!projectToEdit;
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({
    projectName: '',
    companyName: '',
    projectlevel: '',
    computingPower: '',
    projectDuration: '',
    projectBudget: '',
    profitAmount: '',
    securityDeposit: '',
    image: '/gpu.webp',
    description: '',
    telegramLink: '',
    whatsappLink: '',
    representatives: financialRoles.reduce(
      (acc, role) => ({
        ...acc,
        [role.id]: {
          name: '',
          percentage: role.fields[1].defaultValue || '',
          amount: '',
        },
      }),
      {}
    ),
  });

  useEffect(() => {
    if (isEditMode && projectToEdit) {
      setFormData((prev) => ({
        ...prev,
        ...projectToEdit,
        computingPower: projectToEdit.computingPower || '',
        projectlevel: projectToEdit.projectLevel || '',
        projectDuration: projectToEdit.duration || '',
        projectBudget: projectToEdit.budget || '',
        profitAmount: projectToEdit.profitPercentage || '',
        securityDeposit: projectToEdit.securityDeposit || '',
        description: projectToEdit.description || '',
        image: projectToEdit.imageUrl || '/gpu.webp',
        _id: projectToEdit?.id,
        representatives: {
          demandSide: {
            name: projectToEdit.demandRepresentative?.name || '',
            percentage:
              projectToEdit.demandRepresentative?.percentage?.toString() ||
              '100%',
            amount: '',
          },
          executiveSide: {
            name: projectToEdit.executiveRepresentative?.name || '',
            percentage:
              projectToEdit.executiveRepresentative?.percentage?.toString() ||
              '40%',
            amount: '',
          },
          gpuProvider: {
            name: projectToEdit.gpuProvider?.name || '',
            percentage:
              projectToEdit.gpuProvider?.percentage?.toString() || '40%',
            amount: '',
          },
          platform: {
            name: projectToEdit.platform?.name || '',
            percentage: projectToEdit.platform?.percentage?.toString() || '20%',
            amount: '',
          },
        },
      }));
    }
  }, [isEditMode, projectToEdit]);

  useEffect(() => {
    if (formData.projectBudget) {
      const profit = formData.projectBudget * 0.4;
      setFormData((prev) => ({
        ...prev,
        profitAmount: profit.toFixed(2),
        representatives: updateFinancialAmounts(prev.representatives, profit),
      }));
    }
  }, [formData.projectBudget]);

  const updateFinancialAmounts = (representatives, profit) => {
    return {
      demandSide: { ...representatives.demandSide, amount: profit.toFixed(2) },
      executiveSide: {
        ...representatives.executiveSide,
        amount: (profit * 0.4).toFixed(2),
      },
      gpuProvider: {
        ...representatives.gpuProvider,
        amount: (profit * 0.4).toFixed(2),
      },
      platform: {
        ...representatives.platform,
        amount: (profit * 0.2).toFixed(2),
      },
    };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFinancialChange = (role, field, value) => {
    setFormData((prev) => ({
      ...prev,
      representatives: {
        ...prev.representatives,
        [role]: { ...prev.representatives[role], [field]: value },
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      _id: projectToEdit?.id || projectToEdit?._id,
      projectName: formData.projectName,
      companyName: formData.companyName,
      projectLevel: formData.projectlevel,
      computingPower: Number(formData.computingPower),
      duration: formData.projectDuration,
      budget: Number(formData.projectBudget),
      profitPercentage: Number(formData.profitAmount),
      securityDeposit: Number(formData.securityDeposit),
      imageUrl: formData.image,

      demandRepresentative: {
        name: formData.representatives.demandSide.name,
        percentage: parseFloat(formData.representatives.demandSide.percentage),
      },
      executiveRepresentative: {
        name: formData.representatives.executiveSide.name,
        percentage: parseFloat(
          formData.representatives.executiveSide.percentage
        ),
      },
      gpuProvider: {
        name: formData.representatives.gpuProvider.name,
        percentage: parseFloat(formData.representatives.gpuProvider.percentage),
      },
      platform: {
        name: formData.representatives.platform.name,
        percentage: parseFloat(formData.representatives.platform.percentage),
      },

      description: formData.description || '',
      whatsappLink: formData.whatsappLink || '',
      telegramLink: formData.telegramLink || '',
    };

    try {
      const url = isEditMode ? '/api/project' : '/api/project';
      const method = isEditMode ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        alert(`Failed to create project: ${error.error || 'Unknown error'}`);
        return;
      }

      const createdProject = await res.json();

      onCreate(createdProject, isEditMode);
      onClose();
    } catch (error) {
      alert('An unexpected error occurred. Please try again.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-md p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold text-gray-800'>
            {isEditMode ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          {projectFields.map((fieldGroup, groupIndex) => (
            <div
              key={`group-${groupIndex}`}
              className='grid grid-cols-1 md:grid-cols-2 gap-4'
            >
              {fieldGroup.map((field) => (
                <div key={field.id}>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>
                    {field.label}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      name={field.id}
                      value={formData[field.id]}
                      onChange={handleChange}
                      className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                      required={field.required}
                    >
                      {field.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      name={field.id}
                      value={formData[field.id]}
                      onChange={handleChange}
                      className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Description
            </label>
            <textarea
              name='description'
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
            />
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Telegram Link
              </label>
              <input
                type='text'
                name='telegramLink'
                value={formData.telegramLink}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                placeholder='https://t.me/yourchannel'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                WhatsApp Link
              </label>
              <input
                type='text'
                name='whatsappLink'
                value={formData.whatsappLink}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                placeholder='https://wa.me/1234567890'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Project Budget
              </label>
              <input
                type='number'
                name='projectBudget'
                value={formData.projectBudget}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                required
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Profit Percentage
              </label>
              <input
                type='number'
                name='profitAmount'
                value={formData.profitAmount}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Security Deposit
              </label>
              <input
                type='number'
                name='securityDeposit'
                value={formData.securityDeposit}
                onChange={handleChange}
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
          </div>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Project Image
            </label>
            <ImageUploader
              image={image}
              onImageChange={(imageDataUrl) => {
                setImage(imageDataUrl);
                setFormData({ ...formData, image: imageDataUrl });
              }}
              onImageRemove={() => {
                setImage(null);
                setFormData({ ...formData, image: '/gpu.webp' });
              }}
            />
          </div>

          <div className='space-y-6'>
            <h3 className='text-lg font-medium text-gray-800'>
              Financial Distribution
            </h3>

            <div className='space-y-4'>
              {financialRoles.map((role) => (
                <div
                  key={role.id}
                  className='grid grid-cols-3 gap-4 items-start'
                >
                  <div className='flex items-center h-full'>
                    <h4 className='text-md font-medium text-gray-700'>
                      {role.title}
                    </h4>
                  </div>

                  <div>
                    <label className='block text-sm text-gray-500 mb-1'>
                      {role.fields[0].label}
                    </label>
                    <input
                      type={role.fields[0].type}
                      value={formData?.representatives[role?.id]?.name || ''}
                      onChange={(e) =>
                        handleFinancialChange(role.id, 'name', e.target.value)
                      }
                      className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                    />
                  </div>

                  <div>
                    <label className='block text-sm text-gray-500 mb-1'>
                      {role.fields[1].label}
                    </label>
                    <input
                      type={role.fields[1].type}
                      value={formData.representatives[role.id].percentage}
                      onChange={(e) =>
                        handleFinancialChange(
                          role.id,
                          'percentage',
                          e.target.value
                        )
                      }
                      className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className='flex justify-end gap-3 pt-4'>
            <button
              type='button'
              onClick={onClose}
              className='px-4 py-1.5 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50'
            >
              Cancel
            </button>
            <button
              type='submit'
              className='px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700'
            >
              {isEditMode ? 'Update' : 'Create'} Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
