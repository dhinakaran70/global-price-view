import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/models/Item';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || '';

    if (!category) {
      return NextResponse.json({ error: 'Category required' }, { status: 400 });
    }

    const items = await Item.find({ category })
      .select('name slug category unit')
      .lean();

    return NextResponse.json({ items });
  } catch (error) {
    console.error('Items API error:', error);
    return NextResponse.json({ items: [], error: 'Failed to fetch items' }, { status: 500 });
  }
}
