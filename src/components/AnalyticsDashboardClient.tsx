'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

type AnalyticsData = {
  prototype: { id: string; title: string; status: string };
  stats: {
    totalVisits: number;
    totalFeedback: number;
    avgRating: number;
    avgUsability: number;
  };
  charts: {
    ratingDistribution: { rating: string; count: number }[];
    timeSeriesData: { date: string; count: number }[];
  };
  recentFeedback: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
  }[];
};

export default function AnalyticsDashboardClient({ prototypeId }: { prototypeId: string }) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/analytics/${prototypeId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load analytics');
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [prototypeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-xl text-red-500 text-center">
        {error || 'Failed to load data'}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">{data.prototype.title} <span className="text-muted-foreground text-xl font-normal">Analytics</span></h1>
          <div className="mt-2 flex gap-3 text-sm">
            <span className={`px-2 py-0.5 rounded-full border ${
              data.prototype.status === 'PUBLISHED' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/10' : 'border-yellow-500/20 text-yellow-500 bg-yellow-500/10'
            }`}>
              {data.prototype.status}
            </span>
            <Link href={`/prototypes/${data.prototype.id}`} className="text-blue-400 hover:text-blue-300 transition-colors">
              View Public Page &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Visits</p>
          <h3 className="text-3xl font-bold text-white">{data.stats.totalVisits}</h3>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <p className="text-sm font-medium text-muted-foreground mb-1">Total Feedback</p>
          <h3 className="text-3xl font-bold text-white">{data.stats.totalFeedback}</h3>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/20 blur-2xl rounded-full"></div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Avg Rating</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-white">{data.stats.avgRating}</h3>
            <span className="text-sm text-gray-500">/ 5</span>
          </div>
        </div>
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/20 blur-2xl rounded-full"></div>
          <p className="text-sm font-medium text-muted-foreground mb-1">Avg Usability</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-white">{data.stats.avgUsability}</h3>
            <span className="text-sm text-gray-500">/ 5</span>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-6">Rating Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.charts.ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis 
                  dataKey="rating" 
                  stroke="#888" 
                  tick={{fill: '#888'}} 
                  tickFormatter={(val) => `${val} Stars`}
                />
                <YAxis stroke="#888" tick={{fill: '#888'}} allowDecimals={false} />
                <Tooltip 
                  cursor={{fill: '#222'}}
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Time Series */}
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-6">Feedback Over Time</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.charts.timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#888" 
                  tick={{fill: '#888'}} 
                  tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                />
                <YAxis stroke="#888" tick={{fill: '#888'}} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff' }}
                />
                <Line type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 0}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Feedback Preview */}
      <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white">Recent Feedback</h3>
          <Link href={`/prototypes/${data.prototype.id}`} className="text-sm text-blue-400 hover:text-blue-300">
            View all &rarr;
          </Link>
        </div>
        
        {data.recentFeedback.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">No feedback received yet.</p>
        ) : (
          <div className="space-y-4">
            {data.recentFeedback.map((fb) => (
              <div key={fb.id} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                <div className="flex gap-1 text-yellow-500 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className={`w-3 h-3 ${i < fb.rating ? 'fill-current' : 'text-gray-600'}`} viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-sm text-gray-300 line-clamp-2">{fb.comment}</p>
                <p className="text-xs text-gray-500 mt-2">{new Date(fb.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
