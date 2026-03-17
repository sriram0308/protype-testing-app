import Link from 'next/link';
import AnalyticsDashboardClient from '@/components/AnalyticsDashboardClient';

export default function AnalyticsPage({ params }: { params: { id: string } }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-white mb-6 inline-block tracking-wide">
        &larr; Back to Dashboard
      </Link>
      
      <AnalyticsDashboardClient prototypeId={params.id} />
    </div>
  );
}
