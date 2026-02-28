import connectDB from '@/lib/db';
import TradingModel from '@/models/TradingModel';
import { getUserFromToken } from '@/lib/auth';

export async function PATCH(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);
    if (!user || !['admin', 'super-admin', 'merchant'].includes(user.role)) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Trading model id is required' }),
        { status: 400 }
      );
    }

    if ('userId' in updateData) {
      delete updateData.userId;
    }

    const tradingModel = await TradingModel.findById(id);

    if (!tradingModel) {
      return new Response(
        JSON.stringify({ error: 'Trading model not found' }),
        { status: 404 }
      );
    }

    if (
      user.role !== 'super-admin' &&
      String(tradingModel.userId) !== String(user._id)
    ) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
      });
    }

    Object.assign(tradingModel, updateData);
    await tradingModel.save();

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Trading model updated successfully',
        tradingModel,
      }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
