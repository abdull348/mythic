import { X, Copy, Check } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function UserInviteModal({ isOpen, onClose, inviteCode }) {
  const { user, token } = useSelector((state) => state.user);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(user?.invitationCode);
      setCopied(true);
      toast.success('Invitation Code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50'>
      <div className='bg-white rounded-md p-6 w-full max-w-md'>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl text-gray-700 font-semibold'>
            Invite New User
          </h2>
          <button onClick={onClose}>
            <X className='w-6 h-6 text-gray-600' />
          </button>
        </div>
        <p className='text-gray-600 mb-6'>
          Share this invitation code with the user.
        </p>
        <div className='bg-gray-50 p-3 rounded-md border border-gray-300 mb-6'>
          <div className='flex justify-between items-center'>
            <span className='font-mono text-gray-500 text-lg'>
              {user?.invitationCode}
            </span>
            <button
              onClick={copyToClipboard}
              className='text-blue-600 hover:text-blue-800 flex items-center'
            >
              {copied ? (
                <Check className='w-5 h-5 text-green-500' />
              ) : (
                <Copy className='w-5 h-5' />
              )}
            </button>
          </div>
        </div>
        <button
          onClick={onClose}
          className='w-full border-1 font-bold border-blue-500 text-gray-600 py-2 rounded-md'
        >
          Close
        </button>
      </div>
    </div>
  );
}
