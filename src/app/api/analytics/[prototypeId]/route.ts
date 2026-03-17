import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { prototypeId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { prototypeId } = params;

    // Verify ownership
    const prototype = await prisma.prototype.findUnique({
      where: { id: prototypeId },
      include: {
        feedbacks: {
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: { visits: true, feedbacks: true },
        },
      },
    });

    if (!prototype) {
      return NextResponse.json({ message: 'Prototype not found' }, { status: 404 });
    }

    if (prototype.userId !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    // Process data for charts
    const ratingDistribution = [1, 2, 3, 4, 5].map((rating) => ({
      rating: rating.toString(),
      count: prototype.feedbacks.filter((f) => f.rating === rating).length,
    }));

    const avgRating =
      prototype.feedbacks.length > 0
        ? prototype.feedbacks.reduce((acc, f) => acc + f.rating, 0) / prototype.feedbacks.length
        : 0;
        
    const avgUsability =
      prototype.feedbacks.length > 0
        ? prototype.feedbacks.reduce((acc, f) => acc + f.usabilityScore, 0) / prototype.feedbacks.length
        : 0;

    // Group feedback by date for time series chart
    const feedbackByDate: Record<string, number> = {};
    prototype.feedbacks.forEach((f) => {
      const dateStr = f.createdAt.toISOString().split('T')[0];
      feedbackByDate[dateStr] = (feedbackByDate[dateStr] || 0) + 1;
    });

    const timeSeriesData = Object.entries(feedbackByDate).map(([date, count]) => ({
      date,
      count,
    }));

    return NextResponse.json({
      prototype: {
        id: prototype.id,
        title: prototype.title,
        status: prototype.status,
      },
      stats: {
        totalVisits: prototype._count.visits,
        totalFeedback: prototype._count.feedbacks,
        avgRating: Number(avgRating.toFixed(1)),
        avgUsability: Number(avgUsability.toFixed(1)),
      },
      charts: {
        ratingDistribution,
        timeSeriesData,
      },
      recentFeedback: prototype.feedbacks.slice(-5).reverse(), // Last 5
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { message: 'Failed to load analytics' },
      { status: 500 }
    );
  }
}
