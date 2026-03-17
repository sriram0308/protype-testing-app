import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createPrototypeSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  prototypeUrl: z.string().optional(),
  tags: z.array(z.string()),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  screenshot: z.string().optional(), // Base64 data URL
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.role !== 'FOUNDER') {
      return NextResponse.json({ message: 'Only founders can create prototypes' }, { status: 403 });
    }

    const body = await request.json();
    const result = createPrototypeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: 'Invalid input', errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { title, description, prototypeUrl, tags, status, screenshot } = result.data;

    // Create the prototype
    const prototype = await prisma.prototype.create({
      data: {
        title,
        description,
        prototypeUrl: prototypeUrl || '',
        status,
        userId: session.user.id,
        tags: {
          create: tags.map((tag) => ({ name: tag })),
        },
        screenshots: screenshot
          ? {
              create: [{ url: screenshot }],
            }
          : undefined,
      },
    });

    return NextResponse.json(
      { message: 'Prototype created successfully', prototypeId: prototype.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create prototype error:', error);
    return NextResponse.json(
      { message: 'Something went wrong while creating the prototype' },
      { status: 500 }
    );
  }
}
