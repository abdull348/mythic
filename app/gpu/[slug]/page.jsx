'use client';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'next/navigation';
import Loader from '@/app/loading';
import GPUDetailsCard from '@/components/GPU/details/GPUDetailCard';
import RequireAuth from '@/components/shared/RequireAuth';

function GPUDetailsContent() {
  const { user } = useSelector((state) => state.user);
  const { slug } = useParams();

  const [allGpus, setAllGpus] = useState([]);
  const [gpu, setGpu] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGpus = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/gpu', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user?.email}`,
          },
          cache: 'no-store',
        });

        if (!res.ok) throw new Error('Failed to fetch GPUs');

        const data = await res.json();
        setAllGpus(data.gpus);

        const matchedGpu = data.gpus.find((g) => g._id === slug);
        if (!matchedGpu) throw new Error('GPU not found');
        setGpu(matchedGpu);
      } catch (err) {
        setError('GPU not found or an error occurred.');
      } finally {
        setLoading(false);
      }
    };

    if (slug && user) fetchGpus();
  }, [slug, user]);

  if (loading) {
    return <Loader />;
  }

  if (error || !gpu) {
    return (
      <div className='text-center mt-10 text-red-500'>
        {error || 'GPU not found'}
      </div>
    );
  }

  return (
    <div>
      <GPUDetailsCard gpu={gpu} allGpus={allGpus} />
    </div>
  );
}

export default function GPUDetailsPage() {
  return (
    <RequireAuth>
      <GPUDetailsContent />
    </RequireAuth>
  );
}
