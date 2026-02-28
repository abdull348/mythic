import { User, UserRound, SmilePlus } from 'lucide-react';

export const GenderRadio = ({ register, errors, watch }) => {
  const selectedGender = watch('gender');

  return (
    <div className='justify-center'>
      <label className='block text-sm font-medium text-gray-700 mb-2'>
        Gender
      </label>
      <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
        {[
          {
            value: 'male',
            label: 'Male',
            icon: <User className='h-5 w-5 mb-1' />,
          },
          {
            value: 'female',
            label: 'Female',
            icon: <UserRound className='h-5 w-5 mb-1' />,
          },
          {
            value: 'other',
            label: 'Other',
            icon: <SmilePlus className='h-5 w-5 mb-1' />,
          },
        ].map(({ value, label, icon }) => {
          const isSelected = selectedGender === value;

          return (
            <label
              key={value}
              className={`flex items-center justify-center p-3 rounded-md cursor-pointer transition-all 
                border ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 bg-white hover:bg-gray-50'
                }`}
            >
              <input
                type='radio'
                name='gender'
                value={value}
                className='sr-only'
                {...register('gender', {
                  required: 'Please select your gender',
                })}
              />
              <div className='flex flex-col items-center text-gray-900'>
                <span
                  className={`text-blue-600 ${isSelected ? 'scale-110' : ''}`}
                >
                  {icon}
                </span>
                <span className='text-sm font-medium'>{label}</span>
              </div>
            </label>
          );
        })}
      </div>
      {errors.gender && (
        <p className='mt-1 text-sm text-red-600'>{errors.gender.message}</p>
      )}
    </div>
  );
};
