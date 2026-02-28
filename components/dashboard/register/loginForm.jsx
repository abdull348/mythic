// import { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { Eye, EyeOff } from 'lucide-react';
// import {
//   emailValidation,
//   passwordValidation,
//   inputStyle,
// } from '@/lib/constants';

// const LoginForm = ({ onSubmit }) => {
//   const [showPassword, setShowPassword] = useState(false);
//   const {
//     register,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//   } = useForm();

//   const handleFormSubmit = async (data) => {
//     await onSubmit(data);
//   };

//   return (
//     <div className='w-full max-w-md mx-auto bg-white border border-gray-200 rounded-md shadow-lg p-6 md:p-8'>
//       <div className='mb-6 text-center'>
//         <h2 className='text-2xl font-bold text-gray-800'>Welcome Back</h2>
//         <p className='text-gray-500 mt-1'>Sign in to your admin dashboard</p>
//       </div>

//       <form onSubmit={handleSubmit(handleFormSubmit)} className='space-y-6'>
//         <div>
//           <label className='block text-sm font-medium text-gray-700 mb-1'>
//             Email Address
//           </label>
//           <input
//             type='email'
//             {...register('email', emailValidation)}
//             className={inputStyle(errors.email)}
//             placeholder='john@example.com'
//           />
//           {errors.email && (
//             <p className='mt-1 text-sm text-red-600'>{errors.email.message}</p>
//           )}
//         </div>

//         <div className='mb-3'>
//           <label className='block text-sm font-medium text-gray-700 mb-1'>
//             Password
//           </label>
//           <div className='relative'>
//             <input
//               type={showPassword ? 'text' : 'password'}
//               {...register('password', passwordValidation)}
//               className={inputStyle(errors.password)}
//               placeholder='••••••••'
//             />
//             <button
//               type='button'
//               onClick={() => setShowPassword(!showPassword)}
//               className='absolute inset-y-0 right-0 pr-3 flex items-center'
//             >
//               {showPassword ? (
//                 <Eye className='h-5 w-5 text-gray-400' />
//               ) : (
//                 <EyeOff className='h-5 w-5 text-gray-400' />
//               )}
//             </button>
//           </div>
//           {errors.password && (
//             <p className='mt-1 text-sm text-red-600'>
//               {errors.password.message}
//             </p>
//           )}
//         </div>

//         <div className='flex justify-end'>
//           <a
//             href='#'
//             className='text-sm font-medium text-indigo-600 hover:text-indigo-500'
//           >
//             Forgot password?
//           </a>
//         </div>

//         <button
//           type='submit'
//           disabled={isSubmitting}
//           className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-600 ${
//             isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
//           }`}
//         >
//           {isSubmitting ? 'Signing in...' : 'Sign in'}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default LoginForm;
