import { NextResponse } from 'next/server';
import clientPromise from '../../../lib/mongodb';

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('holymoly');
    const products = await db.collection('products').find({}).toArray();
    // Remove MongoDB _id for cleaner response
    const cleaned = products.map(({ _id, ...rest }) => rest);
    return NextResponse.json(cleaned);
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json({ error: 'Failed to read products' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const newProduct = await request.json();
    newProduct.id = Date.now();

    const client = await clientPromise;
    const db = client.db('holymoly');
    await db.collection('products').insertOne(newProduct);

    const { _id, ...productWithoutId } = newProduct;
    return NextResponse.json(productWithoutId, { status: 201 });
  } catch (error) {
    console.error('Add product error:', error);
    return NextResponse.json({ error: 'Failed to add product' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });

    const client = await clientPromise;
    const db = client.db('holymoly');
    await db.collection('products').deleteOne({ id: parseInt(id) });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
