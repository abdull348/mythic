import { Shield, Cpu, FileText, Clock, CreditCard } from 'lucide-react';

export const termsData = [
  {
    icon: Cpu,
    title: '1. Service Usage',
    points: [
      'You must be at least 18 years old to use our services',
      'Account sharing or reselling of resources is prohibited',
      'Illegal or abusive activities will result in immediate termination',
    ],
    description:
      'Our platform provides access to GPU computing resources for AI, machine learning, and other computational tasks. You agree to use these resources responsibly and in compliance with all applicable laws.',
  },
  {
    icon: CreditCard,
    title: '2. Payments & Billing',
    points: [
      'Payments are processed immediately upon rental initiation',
      'No refunds for partial hours used',
      'Automatic renewals can be disabled in your account settings',
      'Late payments may result in service suspension',
    ],
    description:
      'All GPU rentals are billed on an hourly basis unless otherwise specified in your subscription plan.',
  },
  {
    icon: Clock,
    title: '3. Rental Periods',
    points: [
      'Minimum rental period is 1 hour',
      'Extensions can be requested up to 24 hours before expiration',
      'All data is wiped after rental period ends',
      'Overtime usage will be billed at 1.5x standard rate',
    ],
    description:
      'GPU resources are allocated for specific time periods as selected during your rental process.',
  },
  {
    icon: FileText,
    title: '4. Intellectual Property',
    points: [
      'You retain ownership of your uploaded data and models',
      'We claim no rights to your output results',
      'Reverse engineering of our platform is prohibited',
    ],
    description:
      'All content and resources provided through our platform remain the property of GPU Rental Platform or their respective owners.',
  },
  {
    icon: Shield,
    title: '5. Liability & Warranty',
    points: [
      'We are not liable for any indirect or consequential damages',
      "Maximum liability is limited to your last month's payment",
      "We don't guarantee 100% uptime but strive for 99.9% availability",
      'You are responsible for maintaining backups of your data',
    ],
    description:
      'Our services are provided "as-is" without warranties of any kind.',
  },
];
