import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const dataFilePath = path.join(process.cwd(), 'data', 'products.json');

export async function GET() {
  try {
    if (!fs.existsSync(dataFilePath)) return NextResponse.json([]);
    const fileContents = fs.readFileSync(dataFilePath, 'utf8');
    const products = JSON.parse(fileContents);
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read products' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const newProduct = await request.json();
    let products = [];
    if (fs.existsSync(dataFilePath)) {
      products = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
    }
    
    newProduct.id = Date.now();
    products.push(newProduct);
    
    fs.writeFileSync(dataFilePath, JSON.stringify(products, null, 2));
    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add product' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });

    if (!fs.existsSync(dataFilePath)) return NextResponse.json({ error: 'File not found' }, { status: 404 });
    
    let products = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));
    products = products.filter(p => p.id.toString() !== id);
    
    fs.writeFileSync(dataFilePath, JSON.stringify(products, null, 2));
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
