import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import FeedbackForm from '@/components/FeedbackForm';
import FeedbackList from '@/components/FeedbackList';
import Link from 'next/link';
import VisitTracker from '@/components/VisitTracker';

export const dynamic = 'force-dynamic';

export default async function PrototypeDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const prototype = await prisma.prototype.findUnique({
    where: { id: params.id },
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
      _count: { select: { visits: true, feedbacks: true } },
    },
  });

  if (!prototype || prototype.status !== 'PUBLISHED') {
    notFound();
  }

  // Calculate average rating
  const avgRating =
    prototype.feedbacks.length > 0
      ? (
          prototype.feedbacks.reduce((acc, f) => acc + f.rating, 0) /
          prototype.feedbacks.length
        ).toFixed(1)
      : 'No ratings yet';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full relative">
      <VisitTracker prototypeId={prototype.id} />
      
      <div className="mb-6">
        <Link href="/prototypes" className="text-sm font-medium text-muted-foreground hover:text-white mb-4 inline-block tracking-wide">
          &larr; Back to Prototypes
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left Column: Core Info & Main Visuals */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-xl">
            <h1 className="text-4xl font-extrabold text-white mb-4">{prototype.title}</h1>
            
            <div className="flex items-center gap-4 mb-8 text-sm text-muted-foreground flex-wrap">
              <span>By {prototype.user.name}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
              <span>{new Date(prototype.createdAt).toLocaleDateString()}</span>
              {prototype.prototypeUrl && (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
                  <a
                    href={prototype.prototypeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
                  >
                    Open Live Prototype
                    <svg className="w-4 h-4 gap-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {prototype.tags.map((tag) => (
                <span key={tag.id} className="text-xs px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-gray-300">
                  {tag.name}
                </span>
              ))}
            </div>

            <div className="prose prose-invert max-w-none">
              <h3 className="text-xl font-bold text-white mb-4">About the Prototype</h3>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {prototype.description}
              </p>
            </div>
          </div>

          {prototype.screenshots.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">Screenshots</h3>
              <div className="grid grid-cols-1 gap-4">
                {prototype.screenshots.map((shot) => (
                  <div key={shot.id} className="rounded-xl overflow-hidden border border-white/10 bg-black/50">
                    <img src={shot.url} alt="Screenshot" className="w-full h-auto object-contain max-h-[600px]" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Feedback List */}
          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-white mb-6">Feedback ({prototype._count.feedbacks})</h3>
            <FeedbackList feedbacks={prototype.feedbacks} />
          </div>
        </div>

        {/* Right Column: Feedback Form & Stats Sidebar */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full"></div>
            <h3 className="text-lg font-bold text-white mb-4">Average Rating</h3>
            <div className="flex items-end gap-2">
              <span className="text-5xl font-extrabold text-white">{avgRating}</span>
              {typeof avgRating === 'string' && avgRating !== 'No ratings yet' && <span className="text-xl text-gray-400 mb-1">/ 5</span>}
            </div>
          </div>

          <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 sticky top-24">
            <h3 className="text-xl font-bold text-white mb-4">Leave Feedback</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Tested the prototype? Help the founder by reviewing it. Your honest opinion validates their idea.
            </p>
            <FeedbackForm prototypeId={prototype.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
