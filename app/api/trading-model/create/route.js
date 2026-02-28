import connectDB from '@/lib/db';
import TradingModel from '@/models/TradingModel';
import { getUserFromToken } from '@/lib/auth';

export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();
    const user = await getUserFromToken(request);

    if (!user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 403,
      });
    }

    const {
      tradingName,
      EPR,
      demandAmount,
      time,
      leverage,
      amount,
      position,
      portfolioInstrument,
      market,
      realTimeProfit,
      averagePriceChange,
      targetPriceChange,
      marginCall,
      requiredMargin,
      availableMargin,
      marginDeficit,
      visibleToLevels,
    } = body;

    const tradingModel = await TradingModel.create({
      userId: user._id,
      tradingName,
      EPR,
      demandAmount,
      time,
      leverage,
      amount,
      position,
      portfolioInstrument,
      market,
      realTimeProfit,
      averagePriceChange,
      targetPriceChange,
      marginCall,
      requiredMargin,
      availableMargin,
      marginDeficit,
      visibleToLevels,
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Trading model created successfully',
        tradingModel,
      }),
      { status: 201 }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
    });
  }
}
