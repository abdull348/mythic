import { useState, useEffect } from 'react';
import 'react-time-picker/dist/TimePicker.css';
import 'react-clock/dist/Clock.css';

import { useSelector } from 'react-redux';
import { X, Plus } from 'lucide-react';
import ImageUploader from '@/components/shared/ImageUploader';

export default function GPUCreateModal({
  isOpen,
  onClose,
  onCreate,
  gpuToEdit,
}) {
  const isEditMode = !!gpuToEdit;
  const { user } = useSelector((state) => state.user);

  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    tier: '00:00',
    brand: '',
    computePower: '',
    image: '/gpu.webp',
    pricingOptions: [{ label: '', price: '' }],
    features: [''],
    description: '',
  });

  useEffect(() => {
    if (isEditMode && isOpen && gpuToEdit) {
      setFormData({
        name: gpuToEdit.name || '',
        brand: gpuToEdit.brand || '',
        tier: gpuToEdit.tier || '00:00',
        computePower: gpuToEdit.computePower || '',
        image: gpuToEdit.imageUrl || '/gpu.webp',
        pricingOptions: gpuToEdit.pricingOptions?.map((opt) => ({
          label: opt.duration || '',
          price: opt.price?.toString() || '',
        })) || [{ label: '', price: '' }],
        features: gpuToEdit.features || [''],
        description: gpuToEdit.description || '',
      });
      setImage(gpuToEdit.image || null);
    }
  }, [isEditMode, isOpen, gpuToEdit]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handlePricingChange = (index, field, value) => {
    const updatedOptions = [...formData.pricingOptions];
    updatedOptions[index][field] = value;
    setFormData({ ...formData, pricingOptions: updatedOptions });
  };

  const addPricingOption = () => {
    setFormData({
      ...formData,
      pricingOptions: [...formData.pricingOptions, { label: '', price: '' }],
    });
  };

  const removePricingOption = (index) => {
    const updatedOptions = formData.pricingOptions.filter(
      (_, i) => i !== index
    );
    setFormData({ ...formData, pricingOptions: updatedOptions });
  };

  const handleFeatureChange = (index, value) => {
    const updated = [...formData.features];
    updated[index] = value;
    setFormData({ ...formData, features: updated });
  };

  const addFeature = () => {
    setFormData({ ...formData, features: [...formData.features, ''] });
  };

  const removeFeature = (index) => {
    const updated = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      _id: gpuToEdit?.id,
      name: formData.name,
      brand: formData.brand,
      tier: formData.tier,
      computePower: formData.computePower,
      image: formData.image || '/gpu.webp',
      features: formData.features.filter((f) => f.trim() !== ''),
      description: formData.description.trim(),
      pricingOptions: formData.pricingOptions.map((option) => ({
        duration: option.label,
        price: Number(option.price),
      })),
    };

    try {
      const res = await fetch('/api/gpu', {
        method: isEditMode ? 'PATCH' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.email}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const error = await res.json();
        alert(`Error: ${error.error || 'Failed to save GPU'}`);
        return;
      }

      const gpu = await res.json();
      onCreate(gpu);
      onClose();
    } catch (err) {
      alert('An unexpected error occurred while saving GPU');
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'>
      <div className='bg-white rounded-md p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold text-gray-800'>
            {isEditMode ? 'Edit GPU' : 'Add New GPU'}
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700'
          >
            <X className='w-6 h-6' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid grid-cols-1 md:grid-cols-1 gap-4'>
            <div>
              <label className='text-sm font-medium text-gray-700 mb-1'>
                GPU Name
              </label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleInputChange}
                required
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Brand
              </label>
              <input
                type='text'
                name='brand'
                value={formData.brand}
                onChange={handleInputChange}
                required
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>
                Compute Power
              </label>
              <input
                type='text'
                name='computePower'
                value={formData.computePower}
                onChange={handleInputChange}
                required
                className='w-full px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Description
            </label>
            <textarea
              name='description'
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className='w-full px-3 text-gray-600 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
              placeholder='Describe the GPU, use cases, strengths, etc.'
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Features
            </label>
            {formData.features.map((feature, index) => (
              <div key={index} className='flex gap-2 mb-2'>
                <input
                  type='text'
                  value={feature}
                  onChange={(e) => handleFeatureChange(index, e.target.value)}
                  className='flex-1 px-3 py-1.5 border border-gray-300 text-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                  placeholder={`Feature ${index + 1}`}
                />
                {formData.features.length > 1 && (
                  <button
                    type='button'
                    onClick={() => removeFeature(index)}
                    className='text-red-500 hover:text-red-700'
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type='button'
              onClick={addFeature}
              className='flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 mt-1'
            >
              <Plus className='w-4 h-4' />
              Add feature
            </button>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              GPU Image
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

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Pricing Options
            </label>
            {formData.pricingOptions.map((option, index) => (
              <div key={index} className='flex gap-2 mb-2'>
                <input
                  type='text'
                  placeholder='Duration (e.g. 2 hours)'
                  value={option.label}
                  onChange={(e) =>
                    handlePricingChange(index, 'label', e.target.value)
                  }
                  className='flex-1 px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                  required
                />
                <input
                  type='number'
                  placeholder='Price'
                  value={option.price}
                  onChange={(e) =>
                    handlePricingChange(index, 'price', e.target.value)
                  }
                  className='w-24 px-3 py-1.5 text-gray-600 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500'
                  required
                />
                {formData.pricingOptions.length > 1 && (
                  <button
                    type='button'
                    onClick={() => removePricingOption(index)}
                    className='px-2 text-red-500 hover:text-red-700'
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type='button'
              onClick={addPricingOption}
              className='flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 mt-2'
            >
              <Plus className='w-4 h-4' />
              Add more pricing options
            </button>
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
              Save GPU
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
