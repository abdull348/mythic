'use client';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { notFound } from 'next/navigation';

const componentsMap = {
  admins: dynamic(() =>
    import('@/components/dashboard/admins').then((mod) => mod.AdminManagement)
  ),
  assessments: dynamic(() =>
    import('@/components/dashboard/assessments').then(
      (mod) => mod.AssessmentManagement
    )
  ),
  attempts: dynamic(() =>
    import('@/components/dashboard/attempts').then(
      (mod) => mod.AttemptsManagement
    )
  ),
  coin: dynamic(() =>
    import('@/components/dashboard/coinExchange').then(
      (mod) => mod.ExchangeManagement
    )
  ),
  // cms: dynamic(() => import('@/components/dashboard/customers')),
  credit: dynamic(() =>
    import('@/components/dashboard/credits').then((mod) => mod.CreditManagement)
  ),
  debit: dynamic(() =>
    import('@/components/dashboard/debits').then((mod) => mod.DebitManagement)
  ),
  trading: dynamic(() =>
    import('@/components/dashboard/trading').then(
      (mod) => mod.TradingManagement
    )
  ),
  gateways: dynamic(() =>
    import('@/components/dashboard/gateways').then(
      (mod) => mod.GatewayManagement
    )
  ),
  gpus: dynamic(() =>
    import('@/components/dashboard/gpu').then((mod) => mod.GPUManagement)
  ),
  projects: dynamic(() =>
    import('@/components/dashboard/projects').then(
      (mod) => mod.ProjectManagement
    )
  ),
  // login: dynamic(() =>
  //   import('@/components/dashboard/register/loginForm').then((mod) => () => (
  //     <div className='flex items-center justify-center p-0 md:p-4'>
  //       <mod.default />
  //     </div>
  //   ))
  // ),
  register: dynamic(() =>
    import('@/components/dashboard/register/registerForm').then((mod) => () => (
      <div className='flex items-center justify-center p-0 md:p-4'>
        <mod.default />
      </div>
    ))
  ),
  merchants: dynamic(() =>
    import('@/components/dashboard/merchants').then(
      (mod) => mod.MerchantManagement
    )
  ),
  // questions: dynamic(() => import('@/app/dashboard/questions/page')),
  settings: dynamic(() =>
    import('@/components/dashboard/settings').then(
      (mod) => mod.SettingsManagement
    )
  ),
  users: dynamic(() =>
    import('@/components/dashboard/users').then((mod) => mod.UserManagement)
  ),
};

export default function DashboardSlugPage() {
  const { slug } = useParams();

  const Component = componentsMap[slug];

  if (!Component) return notFound();

  return <Component />;
}
