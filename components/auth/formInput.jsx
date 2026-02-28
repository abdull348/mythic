export const FormInput = ({
  id,
  label,
  type = 'text',
  register,
  errors,
  validation,
  placeholder,
  className = '',
}) => {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className='block text-sm font-medium text-gray-700 mb-1'
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        {...register(id, validation)}
        className={`appearance-none block w-full px-3 py-2 text-sm text-gray-700 border ${
          errors?.[id] ? 'border-red-300' : 'border-gray-300'
        } rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out`}
        placeholder={placeholder}
      />
      {errors?.[id] && (
        <p className='mt-1 text-sm text-red-600'>{errors[id].message}</p>
      )}
    </div>
  );
};
