import connectDB from '@/lib/db';
import TradingModel from '@/models/TradingModel';
import JoinTradingModel from '@/models/JoinTradingModel';
import { getUserFromToken } from '@/lib/auth';

export async function DELETE(request) {
  try {
    await connectDB();

    const user = await getUserFromToken(request);
    if (!user || !['admin', 'super-admin', 'merchant'].includes(user.role)) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Trading model id is required' }),
        { status: 400 }
      );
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

    await JoinTradingModel.deleteMany({ tradingModelId: id });

    await TradingModel.findByIdAndDelete(id);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Trading model deleted successfully',
      }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
