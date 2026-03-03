import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';

export async function GET() {
  try {
    await dbConnect();

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const items = await Item.find({}).lean();

    const trending: {
      name: string;
      slug: string;
      category: string;
      unit: string;
      currentPrice: number;
      changePercent: number;
      state: string;
    }[] = [];

    for (const item of items) {
      // Get recent prices (last 7 days) for india
      const recentPrices = await Price.find({
        item_id: item._id,
        state: 'india',
        city: '',
        date: { $gte: sevenDaysAgo },
      })
        .sort({ date: -1 })
        .select('price date -_id')
        .lean();

      // Get previous 7-day prices
      const prevPrices = await Price.find({
        item_id: item._id,
        state: 'india',
        city: '',
        date: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo },
      })
        .sort({ date: -1 })
        .select('price -_id')
        .lean();

      if (recentPrices.length > 0 && prevPrices.length > 0) {
        const currentPrice = recentPrices[0].price;
        const prevAvg =
          prevPrices.reduce((sum, p) => sum + p.price, 0) / prevPrices.length;
        const changePercent = ((currentPrice - prevAvg) / prevAvg) * 100;

        trending.push({
          name: item.name,
          slug: item.slug,
          category: item.category,
          unit: item.unit,
          currentPrice,
          changePercent: Math.round(changePercent * 100) / 100,
          state: 'india',
        });
      }
    }

    // Sort by absolute change percentage (highest volatility first)
    trending.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

    return NextResponse.json({ trending: trending.slice(0, 10) });
  } catch (error) {
    console.error('Trending API error:', error);
    return NextResponse.json({ trending: [], error: 'Failed to fetch trending' }, { status: 500 });
  }
}
