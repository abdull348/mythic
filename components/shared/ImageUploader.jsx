import { useState } from 'react';
import { Upload, CheckCircle2, X } from 'lucide-react';

export default function ImageUploader({ image, onImageChange, onImageRemove }) {
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB.');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Only image files are allowed.');
      return;
    }

    setError('');

    // Convert to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      onImageChange(reader.result); // this will be a base64 string
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className='relative'>
      <label
        htmlFor='gpuImageUpload'
        className={`flex flex-col items-center justify-center p-6 w-full h-32 border-2 border-dashed ${
          image
            ? 'border-indigo-300 bg-indigo-50'
            : 'border-gray-300 bg-gray-50'
        } rounded-md cursor-pointer transition-all`}
      >
        <div className='flex flex-col items-center justify-center text-center'>
          {image ? (
            <>
              <CheckCircle2 className='h-8 w-8 text-green-500 mb-2' />
              <p className='text-sm font-medium text-gray-700 truncate max-w-xs'>
                {typeof image === 'string' ? 'Image selected' : image.name}
              </p>
              <p className='text-xs text-gray-500 mt-1'>Click to change file</p>
            </>
          ) : (
            <>
              <div className='p-3 mb-2 bg-white rounded-full shadow-sm'>
                <Upload className='h-6 w-6 text-indigo-600' />
              </div>
              <p className='text-sm text-gray-700'>
                <span className='font-medium text-indigo-600'>
                  Click to upload
                </span>
              </p>
              <p className='text-xs text-gray-500 mt-1'>PNG, JPG (Max 5MB)</p>
            </>
          )}
        </div>

        <input
          type='file'
          id='gpuImageUpload'
          name='gpuImageUpload'
          accept='image/*'
          className='hidden'
          onChange={handleFileChange}
        />
      </label>

      {image && (
        <button
          type='button'
          onClick={onImageRemove}
          className='absolute -top-2 -right-2 p-1 bg-white rounded-full shadow-md hover:bg-red-50 text-gray-500 hover:text-red-500 transition'
        >
          <X className='h-4 w-4' />
        </button>
      )}
      {error && (
        <p className='mt-2 text-xs text-red-500 text-center'>{error}</p>
      )}
    </div>
  );
}
