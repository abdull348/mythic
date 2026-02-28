import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import GPUHeader from './GPUHeader';
import GPUTable from './GPUTable';
import GPUModal from './GPUModal';
import AvailableGPUTable from './AvailableGPUTable';
import GPUCreateModal from './GPUCreateModal';
import TierTable from './TierTable';

export default function GPUManagement() {
  const { user } = useSelector((state) => state.user);
  const [gpuOrders, setGPUOrders] = useState([]);
  const [isfreeTierOrder, setIsfreeTierOrder] = useState([]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [availableGpus, setAvailableGpus] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGpu, setSelectedGpu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [gpuToEdit, setGpuToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gpus, setGpus] = useState([]);

  useState(() => {
    setGpus([
      {
        id: 1,
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        gpuName: 'NVIDIA RTX 3090',
        computePower: '35.6 TOPS',
        duration: '24 hours',
        status: 'Consumed',
        endTime: null,
        paymentMethod: 'Credit Card',
      },
      {
        id: 2,
        customerName: 'Jane Smith',
        customerEmail: 'jane@example.com',
        gpuName: 'AMD Radeon RX 7900',
        computePower: '51.2 TOPS',
        duration: '48 hours',
        status: 'Approved',
        endTime: null,
        paymentMethod: 'Crypto',
      },
      {
        id: 3,
        customerName: 'Mike Johnson',
        customerEmail: 'mike@example.com',
        gpuName: 'NVIDIA A100',
        computePower: '312 TOPS',
        duration: '72 hours',
        status: 'Pending',
        endTime: null,
        paymentMethod: 'Bank Transfer',
      },
    ]);
  }, []);

  useEffect(() => {
    const fetchAvailableGpus = async () => {
      try {
        const res = await fetch('/api/gpu', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });
        if (!res.ok) throw new Error('Failed to fetch GPUs');
        const data = await res.json();

        const formatted = data.gpus.map((gpu, index) => ({
          id: gpu._id || index,
          name: gpu.name,
          brand: gpu.brand,
          tier: gpu.tier,
          computePower: `${gpu.computePower} TOPS`,
          image: gpu.imageUrl || '/gpu.webp',
          features: gpu.features || [''],
          description: gpu.description || '',
          pricingOptions: gpu.pricingOptions.map((opt) => ({
            duration: opt.duration,
            price: opt.price,
          })),
        }));

        setAvailableGpus(formatted);
      } catch (err) {
        toast.error('Failed to load GPUs');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailableGpus();
  }, []);

  const handleView = (gpu) => {
    setSelectedGpu(gpu);
    setIsModalOpen(true);
  };

  const handleApprove = async (gpu) => {
    try {
      const res = await fetch(
        `/api/gpu/order/status?gpuId=${gpu?.gpuId}&userId=${gpu?.userId}&status=approved`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to approve order');
      }

      toast.success('Order approved successfully');

      setGPUOrders((prev) =>
        prev.map((order) =>
          order.id === gpu.id ? { ...order, status: 'Approved' } : order
        )
      );

      setIsModalOpen(false);
    } catch (error) {
      toast.error(error.message || 'Error approving order');
    }
  };
  const handleDeleteGPU = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this GPU?'
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/gpu?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || 'Failed to delete GPU');
      }

      setAvailableGpus((prev) => prev.filter((gpu) => gpu.id !== id));
      toast.success('GPU deleted successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to delete GPU');
    }
  };

  const handleDecline = async (gpu) => {
    try {
      const res = await fetch(
        `/api/gpu/order/status?gpuId=${gpu?.gpuId}&userId=${gpu?.userId}&status=rejected`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to decline order');
      }

      toast.success('Order declined successfully');

      setGPUOrders((prev) =>
        prev.map((order) =>
          order.id === gpu.id ? { ...order, status: 'Rejected' } : order
        )
      );
      setIsModalOpen(false);
    } catch (error) {
      toast.error(error.message || 'Error declining order');
    }
  };

  const handleCreateGPU = (newGpu) => {
    if (gpuToEdit) {
      setAvailableGpus(
        availableGpus.map((gpu) => (gpu.id === gpuToEdit.id ? newGpu : gpu))
      );
      toast.success(`GPU ${newGpu.name} updated successfully!`);
    } else {
      setAvailableGpus([
        ...availableGpus,
        {
          ...newGpu,
          id: Date.now(),
        },
      ]);
      toast.success(`GPU ${newGpu.name} added successfully!`);
    }
    setIsCreateModalOpen(false);
    setGpuToEdit(null);
  };

  const handleEditGPU = (gpu) => {
    setGpuToEdit(gpu);
    setIsCreateModalOpen(true);
  };

  const handleDelete = async (gpu) => {
    try {
      const res = await fetch(`/api/gpu/order?id=${gpu._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete order');
      }

      toast.success('Order deleted successfully');

      setGPUOrders((prev) => prev.filter((order) => order._id !== gpu._id));
    } catch (error) {
      toast.error(error.message || 'Error deleting order');
    }
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/gpu/order', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.email}`,
          },
        });

        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();
        const freeTierOrders = [];
        const normalOrders = [];

        data.forEach((order) => {
          const mappedOrders = order.gpus.map((gpuEntry) => {
            const gpuInfo = gpuEntry.gpuId;
            const selectedOptions = gpuEntry.selectedOptions;

            const totalDuration = selectedOptions
              .map((opt) => `${opt.duration}h`)
              .join(', ');

            return {
              id: order._id,
              userId: order.userId?._id,
              gpuId: gpuInfo?._id,
              customerName: order.userId?.name || 'Unknown',
              customerEmail: order.userId?.email || 'N/A',
              gpuName: gpuInfo?.name || 'Unknown GPU',
              computePower: `${gpuInfo?.computePower} TOPS`,
              isFreeTier: order?.isFreeTier,
              duration: totalDuration,
              status:
                order.status?.charAt(0).toUpperCase() + order.status.slice(1),
              endTime: null,
              paymentMethod: 'N/A',
            };
          });

          if (order.isFreeTier) {
            freeTierOrders.push(...mappedOrders);
          } else {
            normalOrders.push(...mappedOrders);
          }
        });

        setGPUOrders(normalOrders);
        setIsfreeTierOrder(freeTierOrders);
      } catch (err) {
        toast.error('Failed to load GPU orders');
      }
    };

    fetchOrders();
  }, []);

  const filteredGpus = gpus.filter(
    (gpu) =>
      gpu.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gpu.gpuName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gpu.computePower.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className='p-4 md:p-6'>
      <GPUHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onCreate={() => setIsCreateModalOpen(true)}
      />

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Available GPUs
        </h2>
        <AvailableGPUTable
          gpus={availableGpus}
          onDelete={handleDeleteGPU}
          onEdit={handleEditGPU}
          isLoading={loading}
        />
      </div>

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          GPU Orders
        </h2>
        <GPUTable
          gpus={gpuOrders}
          onView={handleView}
          onDelete={handleDelete}
          isLoading={loading}
        />
      </div>

      <GPUCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setGpuToEdit(null);
        }}
        onCreate={handleCreateGPU}
        gpuToEdit={gpuToEdit}
      />

      <GPUModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        gpu={selectedGpu}
        onApprove={() => handleApprove(selectedGpu)}
        onDecline={() => handleDecline(selectedGpu)}
      />
    </div>
  );
}
