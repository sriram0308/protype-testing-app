import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const feedbackSchema = z.object({
  prototypeId: z.string(),
  rating: z.number().min(1).max(5),
  usabilityScore: z.number().min(1).max(5),
  comment: z.string().min(10),
  suggestions: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const result = feedbackSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { message: 'Invalid input', errors: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { prototypeId, rating, usabilityScore, comment, suggestions } = result.data;

    // Check if prototype exists
    const prototype = await prisma.prototype.findUnique({
      where: { id: prototypeId },
    });

    if (!prototype) {
      return NextResponse.json({ message: 'Prototype not found' }, { status: 404 });
    }

    // Check if user already submitted feedback
    const existingFeedback = await prisma.feedback.findFirst({
      where: {
        prototypeId,
        userId: session.user.id,
      },
    });

    if (existingFeedback) {
      return NextResponse.json(
        { message: 'You have already submitted feedback for this prototype' },
        { status: 409 }
      );
    }

    // Create feedback
    const feedback = await prisma.feedback.create({
      data: {
        rating,
        usabilityScore,
        comment,
        suggestions: suggestions || '',
        prototypeId,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { message: 'Feedback submitted successfully', feedbackId: feedback.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Submit feedback error:', error);
    return NextResponse.json(
      { message: 'Something went wrong' },
      { status: 500 }
    );
  }
}
