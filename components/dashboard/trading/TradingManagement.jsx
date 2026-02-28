import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import TradingHeader from './TradingHeader';
import TradingTable from './TradingTable';
import TradingModal from './TradingModal';
import AvailableTradingTable from './TradingModelTable';
import TradingCreateModal from './TradingCreateModal';
import TimeRequestTable from './TimeRequestTable';

export default function TradingManagement() {
  const [joinedtradings, setJoinedtradings] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [availabletradings, setAvailabletradings] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedtrading, setSelectedtrading] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [tradingToEdit, settradingToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tradings, settradings] = useState([]);
  const [editingTrading, setEditingTrading] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const { user } = useSelector((state) => state.user);

  async function fetchAvailableTradings() {
    try {
      const res = await fetch('/api/trading-model/get', {
        headers: {
          Authorization: `Bearer ${user.email}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch trading models');
      const data = await res.json();

      // ✅ Correctly extract `tradingModels` array from response
      const models = data.tradingModels || [];

      const formatted = models.map((item) => ({
        id: item._id,
        tradingName: item.tradingName || '--',
        epr: item.EPR ?? '--',
        demandAmount: item.demandAmount ?? '--',
        time: item.time || '--',
        leverage: item.leverage ?? '--',
        amount: item.amount ?? '--',
        position: item.position ?? '--',
        portfolioInstrument: item.portfolioInstrument || '--',
        market: item.market || '--',
        realTimeProfit: item.realTimeProfit ?? '--',
        averagePriceChange: item.averagePriceChange ?? '--',
        targetPriceChange: item.targetPriceChange ?? '--',
        requiredMargin: item.requiredMargin ?? '--',
        availableMargin: item.availableMargin ?? '--',
        marginDeficit: item.marginDeficit ?? '--',
      }));

      setAvailabletradings(formatted);
    } catch (error) {
      console.error('Error fetching trading models:', error);
      toast.error('Failed to load trading models');
    } finally {
      setLoading(false);
    }
  }

  async function fetchJoinedtradings() {
    try {
      const res = await fetch('/api/trading-model/join', {
        headers: {
          Authorization: `Bearer ${user?.email}`,
        },
      });

      if (!res.ok) throw new Error('Failed to fetch joined tradings');
      const data = await res.json();

      const formatted = data.map((item) => ({
        id: item._id,
        userName: item.userId?.name || '--',
        level: item.userId?.email || '--',
        tradingModel: item.tradingModelId?.tradingName || '--',
        erp: item.tradingModelId?.EPR || '--',
        demandAmount: item.tradingModelId?.amount || '--',
        time: item.tradingModelId?.time || '--',
        leverage: item.tradingModelId?.leverage || '--',
        amount: item.tradingModelId?.amount || '--',
        position: item.tradingModelId?.position || '--',
        portfolioInstrument: item.tradingModelId?.portfolioInstrument || '--',
        requiredMargin: item.tradingModelId?.requiredMargin || '--',
        availableMargin: item.tradingModelId?.availableMargin || '--',
        marginDepicit: item.tradingModelId?.marginDepicit || '--',
        status: item.status
          ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
          : 'Pending',
      }));

      setJoinedtradings(formatted);
    } catch (error) {
      console.error('Error fetching joined tradings:', error);
      toast.error('Failed to load joined tradings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.email) {
      fetchAvailableTradings();
      fetchJoinedtradings();
    }
  }, [user?.email]);

  const handleView = (gpu) => {
    setSelectedtrading(gpu);
    setIsModalOpen(true);
  };

  const handleApprove = async (tradingJoinId) => {
    try {
      const res = await fetch('/api/trading-model/status', {
        method: 'PATCH', // ✅ changed from POST to PATCH
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          tradingJoinId, // ✅ Only send join trading ID
          status: 'approved',
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to approve');
      }

      const data = await res.json();
      toast.success('Trading approved successfully!');

      setJoinedtradings((prev) =>
        prev.map((trading) =>
          trading._id === tradingJoinId
            ? { ...trading, status: 'Approved' }
            : trading
        )
      );
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDecline = async (tradingJoinId) => {
    try {
      const res = await fetch('/api/trading-model/status', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          tradingJoinId, // ✅ Only send join trading ID
          status: 'declined',
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to decline');
      }

      const data = await res.json();
      toast.success('trading declined successfully!');

      setJoinedtradings((prev) =>
        prev.map((trading) =>
          trading.id === tradingJoinId
            ? { ...trading, status: 'Declined' }
            : trading
        )
      );
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreatetrading = (newtrading) => {
    if (tradingToEdit) {
      setAvailabletradings(
        availabletradings.map((trading) =>
          trading.id === tradingToEdit.id ? newtrading : trading
        )
      );
      toast.success(`trading ${newtrading.tradingName} updated successfully!`);
    } else {
      setAvailabletradings([
        ...availabletradings,
        {
          ...newtrading,
          id: Date.now(),
        },
      ]);
      toast.success(`trading ${newtrading.tradingName} added successfully!`);
    }
    setIsCreateModalOpen(false);
    settradingToEdit(null);
  };

  const handleEdittrading = (trading) => {
    settradingToEdit(trading);
    setIsCreateModalOpen(true);
    setIsEditMode(true);
  };

  // NEW: Handle update trading function
  const handleUpdateTrading = async (updatedTrading) => {
    try {
      // Make sure we have the trading ID from tradingToEdit
      if (!tradingToEdit?.id) {
        toast.error('Trading ID is required for update');
        return false;
      }

      const res = await fetch('/api/trading-model/update', {
        method: 'PATCH', // Changed to PATCH to match your API
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.email}`,
        },
        body: JSON.stringify({
          id: tradingToEdit.id, // Send the ID separately
          ...updatedTrading, // Send the updated data
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to update trading model');
      }

      const data = await res.json();
      toast.success('Trading model updated successfully!');

      // Refresh the available tradings to show updated data
      fetchAvailableTradings();

      return true;
    } catch (err) {
      console.error('Error updating trading model:', err);
      toast.error(err.message || 'Failed to update trading model');
      return false;
    }
  };

  // const handleDelete = (id) => {
  //   settradings(tradings.filter((trading) => trading.id !== id));
  // };

  const handleDeleteAvailabletrading = async (id) => {
    try {
      const res = await fetch(`/api/trading-model/delete?id=${id}`, {
        // Fixed endpoint
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${user.email}`,
        },
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(
          `Failed to delete trading: ${errorData.error || 'Unknown error'}`
        );
        return;
      }

      // Remove the deleted trading from state
      setAvailabletradings((prevtradings) =>
        prevtradings.filter((trading) => trading.id !== id)
      );

      toast.success('Trading model deleted successfully');
    } catch (err) {
      console.error('Error deleting trading:', err);
      toast.error('An unexpected error occurred. Please try again.');
    }
  };

  const filteredtradings = tradings.filter(
    (trading) =>
      trading.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trading.tradingName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trading.computingPower.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className='p-4 md:p-6'>
      <TradingHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onCreate={() => {
          setIsCreateModalOpen(true);
          setIsEditMode(false);
          settradingToEdit(null);
        }}
      />

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Available Trading Model
        </h2>
        <AvailableTradingTable
          tradings={availabletradings}
          onDelete={handleDeleteAvailabletrading}
          onEdit={handleEdittrading}
          isLoading={loading}
        />
      </div>

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Active Trading Model
        </h2>

        <TradingTable
          tradings={joinedtradings}
          isLoading={loading}
          onView={handleView}
          onDelete={(id) =>
            setJoinedtradings(joinedtradings.filter((t) => t.id !== id))
          }
        />
      </div>

      <div>
        <TradingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          trading={selectedtrading}
        />
      </div>

      <div>
        <h2 className='text-xl text-gray-800 font-semibold px-6 mt-5 mb-2'>
          Margin Call
        </h2>
        <TimeRequestTable isLoading={loading} />
      </div>

      <TradingCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          settradingToEdit(null);
          setIsEditMode(false);
        }}
        refreshData={fetchAvailableTradings}
        tradingToEdit={tradingToEdit}
        isEditMode={isEditMode}
        onUpdate={handleUpdateTrading}
      />

      <TradingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        trading={selectedtrading}
        onApprove={handleApprove}
        onDecline={handleDecline}
      />
    </div>
  );
}
