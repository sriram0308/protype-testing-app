import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { prototypeId } = body;

    if (!prototypeId) {
      return NextResponse.json({ message: 'Prototype ID is required' }, { status: 400 });
    }

    await prisma.visit.create({
      data: {
        prototypeId,
        userId: session?.user?.id || null, // Track anon users as well
      },
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Visit tracking error:', error);
    return NextResponse.json(
      { message: 'Failed to record visit' },
      { status: 500 }
    );
  }
}
