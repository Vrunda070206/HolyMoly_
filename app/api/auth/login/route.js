import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const usersFilePath = path.join(process.cwd(), 'data', 'users.json');

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    
    if (!fs.existsSync(usersFilePath)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    
    const fileContents = fs.readFileSync(usersFilePath, 'utf8');
    const users = JSON.parse(fileContents);
    
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    
    // Don't send password back
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to login' }, { status: 500 });
  }
}
