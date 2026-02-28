'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  Users,
  ChevronRight,
  Loader,
  Dot,
  RefreshCcw,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const MODEL_BADGE = {
  approved: { label: 'Running', className: 'text-green-600' },
  completed: { label: 'Completed', className: 'text-blue-600' },
  pending: { label: 'Pending', className: 'text-yellow-600' },
  declined: { label: 'Declined', className: 'text-red-600' },
  margin_call_required: {
    label: 'Margin Call Needed',
    className: 'text-red-600',
  },
  margin_call_pending: {
    label: 'Top-Up Requested',
    className: 'text-orange-500',
  },
  margin_call_approved: {
    label: 'Margin Approved',
    className: 'text-green-600',
  },
};

const formatStatValue = (value, suffix = '') => {
  if (value === null || value === undefined) return '--';
  return `${value}${suffix}`;
};

export default function ModelDashboard({ slug }) {
  const [model, setModel] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [graphLoading, setGraphLoading] = useState(true);
  const [error, setError] = useState(null);
  const [remaining, setRemaining] = useState(0);
  const router = useRouter();
  const { user } = useSelector((state) => state.user);
  const userEmail = user?.email;

  const fetchTradingModel = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `/api/trading-model/status?tradingModelId=${slug}`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userEmail}`,
          },
        }
      );

      if (!res.ok) throw new Error('Failed to fetch trading model');
      const data = await res.json();

      if (!data || !data.time) throw new Error('Invalid API response');
      const [h, m] = data.time.split(':').map(Number);
      const totalSeconds = h * 3600 + m * 60;

      const roundStartedAt = data.roundStartedAt
        ? new Date(data.roundStartedAt)
        : null;
      const now = new Date();

      let remainingSeconds = totalSeconds;
      if (roundStartedAt) {
        const elapsed = Math.floor((now - roundStartedAt) / 1000);
        remainingSeconds = Math.max(totalSeconds - elapsed, 0);
      }

      if (
        ['completed', 'margin_call_required', 'margin_call_pending'].includes(
          data.status
        )
      ) {
        remainingSeconds = 0;
      }
      const marginSnapshot = data.margin || {
        status: 'none',
        required: data.requiredMargin || 0,
        available: data.availableMargin || 0,
        deficit: data.marginDeficit || 0,
      };

      setModel({
        ...data,
        margin: marginSnapshot,
        totalSeconds,
        roundStartedAt,
      });
      setRemaining(remainingSeconds);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug && userEmail) {
      fetchTradingModel();
    }
  }, [slug, userEmail]);

  const fetchGraphData = async () => {
    try {
      setGraphLoading(true);
      const res = await fetch(
        `/api/trading-model/graph-data?tradingModelId=${slug}`,
        {
          headers: { Authorization: `Bearer ${userEmail}` },
        }
      );

      if (!res.ok) throw new Error('Failed to fetch graph data');
      const data = await res.json();
      setGraphData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setGraphLoading(false);
    }
  };

  useEffect(() => {
    if (slug && userEmail) fetchGraphData();
  }, [slug, userEmail]);

  useEffect(() => {
    if (
      !model ||
      !model.roundStartedAt ||
      remaining <= 0 ||
      ['completed', 'margin_call_required', 'margin_call_pending'].includes(
        model.status
      )
    ) {
      return;
    }

    const timer = setInterval(() => {
      setRemaining((prev) => {
        const updated = Math.max(0, prev - 1);
        if (updated === 0) {
          clearInterval(timer);
          handleCompleteRound(model.joinId);
        }
        return updated;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [model, remaining]);

  const handleCompleteRound = async (tradingJoinId) => {
    if (!tradingJoinId || !userEmail) return;
    try {
      const res = await fetch('/api/trading-model/status', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userEmail}`,
        },
        body: JSON.stringify({ tradingJoinId, action: 'complete_round' }),
      });

      if (!res.ok) throw new Error('Unable to complete round');
      const nextState = await res.json();
      toast.success(nextState.message || 'Round updated');
      await fetchTradingModel();
      await fetchGraphData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRequestTopUp = async () => {
    if (!model?.joinId) return;

    try {
      const res = await fetch('/api/trading-model/status', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userEmail}`,
        },
        body: JSON.stringify({
          tradingJoinId: model.joinId,
          action: 'request_margin_topup',
        }),
      });

      if (!res.ok) throw new Error('Failed to submit top-up request');
      toast.success('Top-up request sent to admin');
      await fetchTradingModel();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const roundMeta = useMemo(() => {
    if (!model) return null;
    const current = model.rounds?.current || 1;
    const total = model.rounds?.total || 1;
    const plan = model.rounds?.plan || [];
    const currentType = plan[current - 1] || 'profit';
    return { current, total, currentType };
  }, [model]);

  const fmtTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, '0')}:${m
      .toString()
      .padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading)
    return (
      <section className='max-w-5xl mx-auto px-6 py-12 flex justify-center items-center h-64'>
        <Loader className='h-8 w-8 animate-spin text-indigo-600' />
        <span className='ml-2 text-gray-600'>Loading model...</span>
      </section>
    );

  if (error || !model)
    return (
      <section className='max-w-5xl mx-auto px-6 py-12 text-center'>
        <h2 className='text-xl font-semibold text-red-600 mb-4'>Error</h2>
        <p className='text-gray-700 mb-6'>
          {error || 'Trading model not found'}
        </p>
        <button
          onClick={() => router.back()}
          className='px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700'
        >
          Go Back
        </button>
      </section>
    );

  return (
    <section className='max-w-5xl mx-auto px-6 py-12'>
      <div className='bg-indigo-50 rounded-xl p-8 mb-10 text-center'>
        <h2 className='text-xl font-semibold text-indigo-700 flex justify-center items-center gap-3 mb-4'>
          <TrendingUp className='h-6 w-6 text-indigo-600' />
          {model.tradingModelName} Model
        </h2>
        <p className='text-gray-700 text-sm sm:text-base whitespace-nowrap overflow-hidden flex items-center justify-center'>
          <span className='inline-block mx-1'>
            Market: <strong>{model.market}</strong>
          </span>
          <span className='inline-block mx-3 items-center'>
            <Dot className='h-5 w-5' />
          </span>
          <span className='inline-block mx-1'>
            Leverage: <strong>{model.leverage} x</strong>
          </span>
          <span className='inline-block mx-3 items-center'>
            <Dot className='h-5 w-5' />
          </span>
          <span className='inline-block mx-1'>
            EPR: <strong>{model.EPR} %</strong>
          </span>
        </p>
      </div>

      <div className='grid grid-cols-3 md:grid-cols-3 gap-4 mb-8'>
        <Stat label='Time Remaining' value={fmtTime(remaining)} />
        <Stat label='Amount' value={`${model.amount} USD`} />
        <Stat label='Position' value={model.position} />
        <Stat label='Portfolio Instrument' value={model.portfolioInstrument} />
        <Stat
          label='RealTime Profit'
          value={formatStatValue(model.realTimeProfit, ' USD')}
        />
        <Stat
          label='Round'
          value={`Round ${roundMeta?.current} / ${roundMeta?.total}`}
        />
        <Stat
          label='Status'
          value={MODEL_BADGE[model.status]?.label || model.status}
          valueClass={MODEL_BADGE[model.status]?.className || 'text-gray-800'}
        />
      </div>

      <div className='bg-gray-50 border border-gray-200 rounded-xl p-6 text-center mb-10'>
        <p className='text-gray-700 leading-relaxed max-w-3xl mx-auto'>
          {model.message}
        </p>
      </div>

      <div className='bg-white rounded-2xl border p-6 shadow-sm'>
        <h3 className='text-lg font-semibold text-gray-800 mb-4 text-center'>
          {graphLoading
            ? 'Loading graph...'
            : graphData?.graphType === 'mixed'
            ? 'Profit & Loss Journey'
            : graphData?.graphType === 'profit'
            ? 'Profit Round'
            : graphData?.graphType === 'loss'
            ? 'Loss Round'
            : 'Trading Model Graph'}
        </h3>

        {graphLoading ? (
          <div className='flex justify-center py-10'>
            <Loader className='h-6 w-6 animate-spin text-indigo-500' />
          </div>
        ) : graphData ? (
          <ResponsiveContainer width='100%' height={300}>
            <LineChart data={graphData.data}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='name' />
              <YAxis />
              <Tooltip />
              <Line
                type='monotone'
                dataKey='profit'
                stroke='#22C55E'
                strokeWidth={graphData.graphType === 'loss' ? 1 : 2}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type='monotone'
                dataKey='loss'
                stroke='#EF4444'
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className='text-center text-gray-500'>No graph data available.</p>
        )}
      </div>

      {model?.margin?.status !== 'none' && (
        <div className='rounded-2xl border border-red-200 bg-red-50 p-6 my-10'>
          <h3 className='text-center text-lg font-semibold text-red-600 mb-4'>
            Margin Call
          </h3>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'>
            <Stat
              label='Required Margin'
              value={formatStatValue(model.margin?.required, ' USD')}
            />
            <Stat
              label='Available Margin'
              value={formatStatValue(model.margin?.available, ' USD')}
            />
            <Stat
              label='Margin Deficit'
              value={formatStatValue(model.margin?.deficit, ' USD')}
            />
          </div>

          <div className='text-center space-y-3'>
            <p className='text-sm text-gray-700'>
              A margin call occurs after a loss round. Top-up the required
              amount to continue to the next round.
            </p>
            <div className='flex justify-center gap-3 flex-wrap'>
              <button
                className='px-6 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed'
                onClick={handleRequestTopUp}
                disabled={model.margin?.status !== 'required'}
              >
                {model.margin?.status === 'pending'
                  ? 'Awaiting Approval'
                  : model.margin?.status === 'approved'
                  ? 'Top-Up Approved'
                  : 'Margin Top-Up'}
              </button>
              <button
                className='px-4 py-2 rounded-lg border border-gray-200 text-gray-700 flex items-center gap-2 hover:border-gray-300'
                onClick={fetchTradingModel}
              >
                <RefreshCcw className='h-4 w-4' />
                Refresh Status
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className='relative rounded-2xl overflow-hidden h-[250px] flex items-center justify-center text-center mt-12'
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1581090700227-1e37b190418e?auto=format&fit=crop&w=1170&q=80')`,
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
            Connect with thousands of traders and developers contributing to the
            evolution of AI Trading.
          </p>
          <Link
            href='/contact'
            className='inline-flex items-center gap-2 px-6 py-2 text-white rounded-full font-normal bg-gradient-to-r from-indigo-500 to-violet-600 hover:opacity-90 shadow-lg transition-all duration-200'
          >
            <Users className='h-5 w-5' />
            Join Our Community
            <ChevronRight className='h-4 w-4' />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, valueClass = 'text-gray-800' }) {
  return (
    <div className='rounded-lg border bg-white/80 p-4 text-center'>
      <div className='text-sm text-gray-700 font-semibold'>{label}</div>
      <div className={`text-md font-medium ${valueClass}`}>{value}</div>
    </div>
  );
}
