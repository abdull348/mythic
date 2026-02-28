import { Check, Clock, AlertCircle, Mail, Zap } from 'lucide-react';

const NotificationIcon = ({ type }) => {
  switch (type) {
    case 'success':
      return <Check className='h-5 w-5 text-green-500' />;
    case 'warning':
      return <Clock className='h-5 w-5 text-amber-500' />;
    case 'alert':
      return <AlertCircle className='h-5 w-5 text-red-500' />;
    case 'info':
      return <Mail className='h-5 w-5 text-blue-500' />;
    default:
      return <Zap className='h-5 w-5 text-indigo-500' />;
  }
};

export default NotificationIcon;
