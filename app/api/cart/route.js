import { NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';

// GET cart for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) return NextResponse.json({ error: 'User ID is required' }, { status: 400 });

    const client = await clientPromise;
    const db = client.db('holymoly');
    const user = await db.collection('users').findOne({ id: userId });

    if (!user) return NextResponse.json({ cart: [] }, { status: 200 });

    return NextResponse.json({ cart: user.cart || [] }, { status: 200 });
  } catch (error) {
    console.error('Get cart error:', error);
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 });
  }
}

// UPDATE cart for a user
export async function POST(request) {
  try {
    const { userId, cart } = await request.json();

    if (!userId || !cart) return NextResponse.json({ error: 'User ID and Cart are required' }, { status: 400 });

    const client = await clientPromise;
    const db = client.db('holymoly');
    await db.collection('users').updateOne({ id: userId }, { $set: { cart } });

    return NextResponse.json({ success: true, cart }, { status: 200 });
  } catch (error) {
    console.error('Update cart error:', error);
    return NextResponse.json({ error: 'Failed to update cart' }, { status: 500 });
  }
}
