import {
  User,
  Settings2,
  Wallet,
  Banknote,
  History,
  Bell,
  CircleDollarSign,
  Replace,
} from 'lucide-react';
import ProfileInfo from './profile';
import SetupAccount from './setupAccount';
import WalletTab from './wallet';
import Deposit from './deposit';
import Withdraw from './withdraw';
import Notification from './notification';
import TransactionHistory from './transactionHistory';
import ExchangeCenter from './exchangeCenter';

export const getTabs = (userData) => [
  {
    id: 'profile',
    icon: <User size={20} />,
    label: 'Profile',
    component: <ProfileInfo userData={userData} />,
  },
  {
    id: 'account',
    icon: <Settings2 size={20} />,
    label: 'Setup Account',
    component: <SetupAccount userData={userData} />,
  },
  {
    id: 'wallet',
    icon: <Wallet size={20} />,
    label: 'Wallet',
    component: <WalletTab userData={userData} />,
  },
  {
    id: 'exchange',
    icon: <Replace size={20} />,
    label: 'Exchange Center',
    component: <ExchangeCenter userData={userData} />,
  },
  {
    id: 'deposit',
    icon: <CircleDollarSign size={20} />,
    label: 'Deposit',
    component: <Deposit userData={userData} />,
  },
  {
    id: 'withdraw',
    icon: <Banknote size={20} />,
    label: 'Withdraw',
    component: <Withdraw userData={userData} />,
  },
  {
    id: 'history',
    icon: <History size={20} />,
    label: 'Transaction History',
    component: <TransactionHistory userData={userData} />,
  },
  {
    id: 'notification',
    icon: <Bell size={20} />,
    label: 'Notification',
    component: <Notification userData={userData} />,
  },
];
