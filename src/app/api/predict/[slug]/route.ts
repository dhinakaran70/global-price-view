import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';
import { predictPrices } from '@/lib/forecast';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();

    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const state = searchParams.get('state') || 'india';
    const days = parseInt(searchParams.get('days') || '7', 10);
    const city = searchParams.get('city') || '';

    const item = await Item.findOne({ slug }).lean();
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    // Get last 90 days of historical data for prediction
    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - 90);

    const priceFilter: Record<string, unknown> = {
      item_id: item._id,
      state,
      date: { $gte: dateFrom },
    };

    if (city) {
      priceFilter.city = city;
    } else {
      priceFilter.city = '';
    }

    const historicalPrices = await Price.find(priceFilter)
      .sort({ date: 1 })
      .select('price date -_id')
      .lean();

    const priceData = historicalPrices.map((p) => ({
      price: p.price,
      date: p.date.toISOString().split('T')[0],
    }));

    const forecast = predictPrices(priceData, Math.min(days, 30));

    return NextResponse.json({
      item: item.name,
      slug: item.slug,
      state,
      daysAhead: days,
      forecast,
      disclaimer: 'Forecast for informational purposes only. Actual prices may vary.',
    });
  } catch (error) {
    console.error('Predict API error:', error);
    return NextResponse.json({ error: 'Prediction failed' }, { status: 500 });
  }
}
