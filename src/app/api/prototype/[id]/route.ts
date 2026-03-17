import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;

    if (!id) {
      return NextResponse.json({ message: 'Prototype ID is required' }, { status: 400 });
    }

    const prototype = await prisma.prototype.findUnique({
      where: { id },
      include: {
        user: { select: { name: true } },
        tags: true,
        screenshots: true,
        feedbacks: {
          include: {
            user: { select: { name: true, role: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { visits: true, feedbacks: true },
        },
      },
    });

    if (!prototype) {
      return NextResponse.json({ message: 'Prototype not found' }, { status: 404 });
    }

    // Only allow viewing if published or if we add auth check here later
    if (prototype.status !== 'PUBLISHED') {
      return NextResponse.json({ message: 'Prototype not available' }, { status: 403 });
    }

    return NextResponse.json(prototype);
  } catch (error) {
    console.error('Fetch prototype error:', error);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 }
    );
  }
}
