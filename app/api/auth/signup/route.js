import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();
    
    // Ensure file exists
    if (!fs.existsSync(usersFilePath)) {
      fs.writeFileSync(usersFilePath, JSON.stringify([]));
    }
    
    const fileContents = fs.readFileSync(usersFilePath, 'utf8');
    const users = JSON.parse(fileContents);
    
    // Check if user already exists
    if (users.find(u => u.email === email)) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }
    
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // In a real app, hash this!
      cart: []
    };
    
    users.push(newUser);
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
    
    // Don't send password back
    const { password: _, ...userWithoutPassword } = newUser;
    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
