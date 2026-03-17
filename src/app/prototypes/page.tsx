import { prisma } from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function PrototypesPage({
  searchParams,
}: {
  searchParams: { page?: string };
}) {
  const limit = 12;
  const page = parseInt(searchParams.page || '1');
  const skip = (page - 1) * limit;

  const [prototypes, total] = await Promise.all([
    prisma.prototype.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        tags: true,
        user: { select: { name: true } },
        _count: { select: { feedbacks: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.prototype.count({ where: { status: 'PUBLISHED' } }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-white mb-4">Explore Prototypes</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Discover new ideas, test early builds, and help founders shape the future.
        </p>
      </div>

      {prototypes.length === 0 ? (
        <div className="text-center py-20 bg-white/[0.02] border border-white/10 rounded-2xl border-dashed">
          <p className="text-muted-foreground">No prototypes published yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {prototypes.map((prototype) => (
            <Link href={`/prototypes/${prototype.id}`} key={prototype.id} className="group block h-full">
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl overflow-hidden hover:border-white/30 hover:bg-white/[0.04] transition-all flex flex-col h-full relative cursor-pointer pt-6 pb-6 px-6">
                
                {/* Top specific content */}
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-blue-400 transition-colors">
                    {prototype.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>by {prototype.user.name}</span>
                    <span>&bull;</span>
                    <span>{new Date(prototype.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-400 line-clamp-3 mb-6 flex-1">
                  {prototype.description}
                </p>

                {/* Tags & Footer */}
                <div className="mt-auto pt-4 border-t border-white/10 flex justify-between items-center">
                  <div className="flex gap-2 truncate pr-4">
                    {prototype.tags.slice(0, 2).map((tag) => (
                      <span key={tag.id} className="text-xs px-2 py-1 bg-white/5 rounded-md text-gray-300 whitespace-nowrap">
                        {tag.name}
                      </span>
                    ))}
                    {prototype.tags.length > 2 && (
                      <span className="text-xs px-2 py-1 bg-white/5 rounded-md text-gray-300">
                        +{prototype.tags.length - 2}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 text-sm font-medium text-blue-400 shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                    {prototype._count.feedbacks}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-12 flex justify-center gap-2">
          {page > 1 && (
            <Link href={`/prototypes?page=${page - 1}`} className="px-4 py-2 bg-white/5 border border-white/10 rounded-md hover:bg-white/10 text-sm text-white">
              Previous
            </Link>
          )}
          <span className="px-4 py-2 text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`/prototypes?page=${page + 1}`} className="px-4 py-2 bg-white/5 border border-white/10 rounded-md hover:bg-white/10 text-sm text-white">
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
