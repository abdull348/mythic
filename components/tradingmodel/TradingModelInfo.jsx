'use client';
import { useState } from 'react';
import {
  Info,
  AlertTriangle,
  Clock,
  ShieldCheck,
  BadgeDollarSign,
  ChevronDown,
  CheckCircle,
  Users,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';

export default function TradingModelInfo() {
  const faqs = [
    {
      q: 'What are the key advantages of AI automated trading?',
      a: (
        <ul className='list-disc pl-5 space-y-1'>
          <li>
            <strong>Speed:</strong> Millisecond-level monitoring and order
            execution.
          </li>
          <li>
            <strong>Objectivity:</strong> Strategy driven by algorithms, free
            from emotional interference.
          </li>
          <li>
            <strong>Always On:</strong> 24/7 continuous operation across global
            markets.
          </li>
          <li>
            <strong>Adaptive Learning:</strong> Models evolve with market
            conditions for ongoing optimization.
          </li>
          <li>
            <strong>Risk Control:</strong> Real-time position adjustment based
            on volatility and risk metrics.
          </li>
        </ul>
      ),
    },
    {
      q: 'How does AI make trading decisions?',
      a: (
        <p>
          AI processes both historical and real-time data, extracts key
          features, and applies predictive models. Trades are executed with
          built-in risk management mechanisms including stop-loss, take-profit,
          and maximum drawdown rules.
        </p>
      ),
    },
    {
      q: 'Which markets can AI automated trading be applied to?',
      a: (
        <p>
          AI automated trading can be applied to cryptocurrencies, forex,
          indices, futures, stocks, and ETFs — especially effective in 24/7
          markets such as cryptocurrency.
        </p>
      ),
    },
  ];

  return (
    <section className='mt-10 max-w-6xl mx-auto px-4 md:px-6 space-y-10'>
      <header className='text-center'>
        <h2 className='text-2xl md:text-3xl font-semibold text-gray-900'>
          Why Manual Traders Often Lose
        </h2>
        <p className='mt-2 text-sm text-gray-600 max-w-2xl mx-auto'>
          Understand the structural limitations of manual trading and how
          AI-driven systems address them.
        </p>
      </header>

      <div className='rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 border border-gray-100 p-6 flex items-start gap-4'>
        <Info className='h-6 w-6 text-indigo-600 mt-1' />
        <p className='text-gray-800 font-medium'>
          In fast-moving markets, manual trading struggles with latency, bias,
          and limited coverage — AI provides speed, consistency and continuous
          monitoring.
        </p>
      </div>

      <div className='grid md:grid-cols-3 gap-4'>
        <InfoCard
          icon={<Clock className='h-5 w-5 text-rose-500' />}
          title='Data Overload'
          desc='The human brain can’t process millions of market signals in real time.'
        />
        <InfoCard
          icon={<AlertTriangle className='h-5 w-5 text-amber-500' />}
          title='Emotional Bias'
          desc='Fear and greed influence timing and execution, leading to poor outcomes.'
        />
        <InfoCard
          icon={<Clock className='h-5 w-5 text-sky-500' />}
          title='Limited Coverage'
          desc='Human traders can’t monitor markets 24/7 — AI can, continuously.'
        />
      </div>

      <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-6'>
        <div className='flex items-center gap-3 mb-4'>
          <ShieldCheck className='h-6 w-6 text-emerald-600' />
          <h3 className='text-lg font-semibold text-gray-900'>
            Frequently Asked Questions
          </h3>
        </div>
        <div className='space-y-3'>
          {faqs.map((item, idx) => (
            <AccordionItem key={idx} question={item.q}>
              {item.a}
            </AccordionItem>
          ))}
        </div>
      </div>

      <div className='bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-6 space-y-3'>
        <h3 className='text-xl font-semibold text-gray-900 flex items-center gap-2'>
          <AlertTriangle className='h-5 w-5 text-amber-600' />
          Does AI Guarantee Profits?
        </h3>
        <p className='text-gray-700'>
          No, profits are not guaranteed. Performance depends on data quality,
          model design, and risk management discipline. However, in terms of
          efficiency and consistency, AI models generally outperform manual
          trading.
        </p>
        <p className='text-gray-700 font-medium'>
          ✨ When participating in the AI automated trading model training
          program, users are additionally covered by a{' '}
          <span className='text-indigo-400 font-semibold'>
            Compensation Insurance Agreement
          </span>
          , providing extra protection during the training phase.
        </p>
      </div>

      <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4'>
        <div className='flex items-center gap-2'>
          <BadgeDollarSign className='h-6 w-6 text-indigo-400' />
          <h3 className='text-lg font-semibold text-gray-900'>
            Compensation Insurance Agreement
          </h3>
        </div>
        <p className='text-gray-700'>
          The Compensation Insurance Agreement protects participants during the
          AI trading model training and optimization phase. If re-margining is
          needed, the platform matches the participant’s contribution —
          providing extra protection and preserving principal value.
        </p>
        <div className='bg-gray-50 border border-gray-100 rounded-lg p-4'>
          <p className='text-sm text-gray-600'>
            <strong>Example:</strong> If a participant adds{' '}
            <span className='font-medium text-gray-800'>$1,000</span> in margin,
            the platform adds another{' '}
            <span className='font-medium text-gray-800'>$1,000</span> — boosting
            both capital and resilience.
          </p>
        </div>
        <p className='text-sm text-gray-600 flex items-center gap-1'>
          <CheckCircle className='h-4 w-4 text-emerald-500' />
          Users are encouraged to review the complete Compensation Agreement
          before participation.
        </p>
      </div>

      <div
        className='relative rounded-2xl overflow-hidden h-[250px] flex items-center justify-center text-center'
        style={{
          backgroundImage: `url('https://plus.unsplash.com/premium_photo-1661605653366-b1a6a6831cd4?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=1169')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className='absolute inset-0 bg-black/60' />
        <div className='relative z-10 px-6'>
          <h2 className='text-2xl md:text-3xl font-medium text-white mb-3'>
            Join the Community Now!
          </h2>
          <p className='text-gray-200 mb-6 max-w-2xl'>
            Connect with thousands of traders, analysts, and developers
            contributing to the evolution of Mythic AI’s Trading Intelligence
            Network.
          </p>
          <Link
            href='/contact'
            className='inline-flex items-center gap-2 px-6 py-1.5 text-white rounded-full font-normal bg-gradient-to-r from-indigo-500 to-violet-600 hover:opacity-90 shadow-lg transition-all duration-200'
          >
            <Users className='h-5 w-5' />
            Join Our Community
            <ChevronRight className='h-4 w-4 transition-transform group-hover:translate-x-1' />
          </Link>
        </div>
      </div>
    </section>
  );
}

function InfoCard({ icon, title, desc }) {
  return (
    <div className='flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 shadow-sm'>
      <div className='mt-1'>{icon}</div>
      <div>
        <p className='font-semibold text-gray-800'>{title}</p>
        <p className='text-sm text-gray-600'>{desc}</p>
      </div>
    </div>
  );
}

function AccordionItem({ question, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className='border border-gray-100 rounded-lg overflow-hidden'>
      <button
        onClick={() => setOpen((s) => !s)}
        className='w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50'
      >
        <div className='flex items-center gap-3 text-left'>
          <ChevronDown
            className={`h-4 w-4 transform transition-transform ${
              open ? 'rotate-180 text-indigo-600' : 'text-gray-400'
            }`}
          />
          <span className='font-medium text-gray-800'>{question}</span>
        </div>
        <span className='text-sm text-gray-500'>{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className='px-4 py-3 bg-white text-sm text-gray-600 border-t border-gray-50'>
          {children}
        </div>
      )}
    </div>
  );
}
