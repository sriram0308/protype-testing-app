import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const skip = (page - 1) * limit;

    const [prototypes, total] = await Promise.all([
      prisma.prototype.findMany({
        where: {
          status: 'PUBLISHED',
        },
        include: {
          tags: true,
          user: {
            select: { name: true },
          },
          _count: {
            select: { feedbacks: true },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.prototype.count({
        where: { status: 'PUBLISHED' },
      }),
    ]);

    return NextResponse.json({
      prototypes,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        currentPage: page,
      },
    });
  } catch (error) {
    console.error('Fetch prototypes error:', error);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 }
    );
  }
}
