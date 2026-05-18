import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

// GET cart for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    if (!fs.existsSync(usersFilePath)) {
      return NextResponse.json({ cart: [] }, { status: 200 });
    }

    const fileContents = fs.readFileSync(usersFilePath, 'utf8');
    const users = JSON.parse(fileContents);
    
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ cart: user.cart || [] }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 });
  }
}

// UPDATE cart for a user
export async function POST(request) {
  try {
    const { userId, cart } = await request.json();

    if (!userId || !cart) {
      return NextResponse.json({ error: 'User ID and Cart are required' }, { status: 400 });
    }

    const fileContents = fs.readFileSync(usersFilePath, 'utf8');
    const users = JSON.parse(fileContents);
    
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    users[userIndex].cart = cart;
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));

    return NextResponse.json({ success: true, cart }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update cart' }, { status: 500 });
  }
}
