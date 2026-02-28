import connectDB from '@/lib/db';
import TradingModel from '@/models/TradingModel';
import JoinTradingModel from '@/models/JoinTradingModel';
import { getUserFromToken } from '@/lib/auth';
import mongoose from 'mongoose';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const tradingModelId = searchParams.get('tradingModelId');
    const userIdQuery = searchParams.get('userId');
    const user = await getUserFromToken(request);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    if (userIdQuery && tradingModelId) {
      const tradingModel = await TradingModel.findOne({
        _id: tradingModelId,
      }).populate('userId', 'name email role');

      if (!tradingModel) {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Trading model not found',
          }),
          { status: 404 }
        );
      }

      return new Response(
        JSON.stringify({
          success: true,
          tradingModels: [tradingModel],
        }),
        { status: 200 }
      );
    }

    let tradingModels = [];

    if (user.role === 'super-admin') {
      tradingModels = await TradingModel.find().populate(
        'userId',
        'name email role'
      );
    } else if (user.role === 'admin' || user.role === 'merchant') {
      tradingModels = await TradingModel.find({ userId: user._id }).populate(
        'userId',
        'name email role'
      );
    } else {
      const level = user.level?.toLowerCase();
      if (!level) {
        return new Response(
          JSON.stringify({ success: true, tradingModels: [] }),
          { status: 200 }
        );
      }

      tradingModels = await TradingModel.find({
        visibleToLevels: { $in: [level] },
      }).populate('userId', 'name email role');
    }

    if (user.role === 'user' && tradingModels.length > 0) {
      const tradingModelIds = tradingModels.map((model) =>
        model._id instanceof mongoose.Types.ObjectId
          ? model._id
          : new mongoose.Types.ObjectId(model._id)
      );

      const joinRequests = await JoinTradingModel.find({
        userId: new mongoose.Types.ObjectId(user._id),
        tradingModelId: { $in: tradingModelIds },
      })
        .sort({ createdAt: -1 })
        .lean();

      const joinStatusMap = new Map();
      joinRequests.forEach((joinRequest) => {
        const modelId = joinRequest.tradingModelId.toString();
        if (!joinStatusMap.has(modelId)) {
          joinStatusMap.set(modelId, joinRequest.status);
        }
      });

      tradingModels = tradingModels.map((model) => {
        const modelObj = model.toObject ? model.toObject() : model;
        const modelId = modelObj._id.toString();
        const joinStatus = joinStatusMap.get(modelId);

        let status = 'available';
        if (joinStatus === 'completed') {
          status = 'completed';
        } else if (joinStatus === 'approved') {
          status = 'in_progress';
        } else if (joinStatus === 'pending') {
          status = 'pending';
        } else if (joinStatus === 'declined') {
          status = 'available';
        }

        return {
          ...modelObj,
          status,
        };
      });
    } else if (user.role === 'user') {
      tradingModels = tradingModels.map((model) =>
        model.toObject ? model.toObject() : model
      );
    }

    return new Response(JSON.stringify({ success: true, tradingModels }), {
      status: 200,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
