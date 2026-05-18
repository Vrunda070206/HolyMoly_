import { NextResponse } from 'next/server';
import clientPromise from '../../../../lib/mongodb';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    const client = await clientPromise;
    const db = client.db('holymoly');
    const users = db.collection('users');

    // Check if user already exists
    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // plain text for now — upgrade to bcrypt later
      cart: [],
      createdAt: new Date(),
    };

    await users.insertOne(newUser);

    const { password: _, _id, ...userWithoutPassword } = newUser;
    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
