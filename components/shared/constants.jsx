export const nameValidation = {
  required: 'Name is required',
  minLength: {
    value: 2,
    message: 'Name must be at least 2 characters',
  },
};

export const emailValidation = {
  required: 'Email is required',
  pattern: {
    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    message: 'Invalid email address',
  },
};

export const passwordValidation = {
  required: 'Password is required',
  minLength: {
    value: 8,
    message: 'Password must be at least 8 characters',
  },
};

export const confirmPasswordValidation = (watchedPassword) => ({
  required: 'Please confirm your password',
  validate: (value) => value === watchedPassword || 'Passwords do not match',
});

export const addressValidation = {
  required: 'Address is required',
};

export const inputStyle = (hasError) =>
  `w-full rounded-md px-3 py-2 text-gray-700 border text-sm focus:outline-none focus:ring-1 ${
    hasError
      ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
      : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
  }`;

export const getCategoryClass = (category) => {
  switch (category) {
    case 'intern':
      return 'bg-blue-100 text-blue-800';
    case 'junior':
      return 'bg-green-100 text-green-800';
    case 'advanced':
      return 'bg-purple-100 text-purple-800';
    case 'senior':
      return 'bg-yellow-100 text-yellow-800';
    case 'expert':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/&/g, 'and')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
}
