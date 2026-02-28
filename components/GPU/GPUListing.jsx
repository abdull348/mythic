import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import GPUCard from './GPUCard';
import { slugify } from '@/components/shared/constants';

export default function GPUListing() {
  const { user } = useSelector((state) => state.user);
  const [gpus, setGpus] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGPUs() {
      setLoading(true);
      try {
        const res = await fetch('/api/gpu', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });

        if (!res.ok) {
          throw new Error('Network response was not ok');
        }

        const data = await res.json();

        if (data && Array.isArray(data.gpus)) {
          const gpusWithSlugs = data.gpus.map((gpu) => ({
            ...gpu,
            slug: slugify(gpu._id),
          }));
          setGpus(gpusWithSlugs);
        } else {
          setGpus([]);
        }
      } catch (err) {
        setGpus([]);
      } finally {
        setLoading(false);
      }
    }

    fetchGPUs();
  }, []);

  return (
    <div className='max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 p-3 md:p-0 gap-6'>
      {loading ? (
        <div className='col-span-full py-8 text-center'>
          <div className='flex justify-center items-center gap-2'>
            <span className='h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent'></span>
            <span className='text-gray-600'>Loading GPUs...</span>
          </div>
        </div>
      ) : gpus.length === 0 ? (
        <div className='col-span-full py-10 text-center text-gray-500'>
          No GPU available.
        </div>
      ) : (
        gpus.map((gpu) => (
          <div key={gpu._id || gpu.slug}>
            <GPUCard gpu={gpu} />
          </div>
        ))
      )}
    </div>
  );
}
