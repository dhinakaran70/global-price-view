import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import Price from '@/models/Price';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();

    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const state = searchParams.get('state') || 'india';
    const days = parseInt(searchParams.get('days') || '30', 10);
    const city = searchParams.get('city') || '';

    const item = await Item.findOne({ slug }).lean();
    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - days);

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

    const prices = await Price.find(priceFilter)
      .sort({ date: 1 })
      .select('price date -_id')
      .lean();

    return NextResponse.json({
      item: {
        name: item.name,
        slug: item.slug,
        category: item.category,
        unit: item.unit,
        description: item.description,
      },
      state,
      city,
      prices: prices.map((p) => ({
        price: p.price,
        date: p.date.toISOString().split('T')[0],
      })),
    });
  } catch (error) {
    console.error('Prices API error:', error);
    return NextResponse.json({ error: 'Failed to fetch prices' }, { status: 500 });
  }
}
