import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';
import SearchLog from '@/models/SearchLog';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';
    const state = searchParams.get('state') || '';

    if (!q || q.length < 1) {
      return NextResponse.json({ results: [] });
    }

    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const filter: Record<string, unknown> = {
      $or: [{ name: regex }, { category: regex }, { description: regex }],
    };

    if (state) {
      filter.states = state;
    }

    const results = await Item.find(filter)
      .select('name slug category unit states')
      .limit(10)
      .lean();

    // Log search (fire-and-forget)
    if (results.length > 0) {
      SearchLog.create({
        item_id: results[0]._id,
        query: q,
        timestamp: new Date(),
      }).catch(() => {});
    }

    return NextResponse.json({
      results: results.map((item) => ({
        name: item.name,
        slug: item.slug,
        category: item.category,
        unit: item.unit,
        state: state || 'india',
      })),
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ results: [], error: 'Search failed' }, { status: 500 });
  }
}
