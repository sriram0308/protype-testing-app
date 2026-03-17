import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) return null;

  const prototypes = await prisma.prototype.findMany({
    where: { userId: session.user.id },
    include: {
      _count: {
        select: { feedbacks: true, visits: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">Welcome back, {session.user.name}</p>
        </div>
        {session.user.role === 'FOUNDER' && (
          <Link
            href="/dashboard/create"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-500 transition-colors"
          >
            + Create Prototype
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Prototypes</p>
          <h3 className="text-3xl font-bold text-white">{prototypes.length}</h3>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Feedback</p>
          <h3 className="text-3xl font-bold text-white">
            {prototypes.reduce((acc: number, p: { _count: { feedbacks: number } }) => acc + p._count.feedbacks, 0)}
          </h3>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Visits</p>
          <h3 className="text-3xl font-bold text-white">
            {prototypes.reduce((acc: number, p: { _count: { visits: number } }) => acc + p._count.visits, 0)}
          </h3>
        </div>
      </div>

      <h2 className="text-xl font-bold text-white mb-6">Your Prototypes</h2>

      {prototypes.length === 0 ? (
        <div className="text-center py-20 bg-white/[0.02] border border-white/10 rounded-2xl border-dashed">
          <p className="text-muted-foreground mb-4">You haven&apos;t created any prototypes yet.</p>
          {session.user.role === 'FOUNDER' && (
            <Link
              href="/dashboard/create"
              className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-gray-200 transition-colors inline-block"
            >
              Create your first prototype
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prototypes.map((prototype) => (
            <div key={prototype.id} className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-all flex flex-col group">
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-white line-clamp-1">{prototype.title}</h3>
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                    prototype.status === 'PUBLISHED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                  }`}>
                    {prototype.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-6">{prototype.description}</p>
                
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    {prototype._count.feedbacks}
                  </div>
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    {prototype._count.visits}
                  </div>
                </div>
              </div>
              <div className="border-t border-white/5 bg-black/20 p-4 flex justify-between gap-4">
                <Link
                  href={`/prototypes/${prototype.id}`}
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  View Page
                </Link>
                <Link
                  href={`/dashboard/analytics/${prototype.id}`}
                  className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Analytics &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
