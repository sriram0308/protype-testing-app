import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="text-center max-w-4xl mx-auto space-y-8">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-white/80 mb-4">
          <span className="flex h-2 w-2 rounded-full bg-blue-500 mr-2"></span>
          Now in Open Beta
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight">
          Test your prototypes with <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
            real users in minutes
          </span>
        </h1>
        
        <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto">
          Upload your startup ideas, mockups, and early builds. Get actionable feedback from a community of early adopters, and iterate faster.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto px-8 py-3.5 bg-white text-black text-sm font-semibold rounded-full hover:bg-gray-200 transition-all shadow-[0_0_30px_-5px_rgba(255,255,255,0.3)]"
          >
            Start testing for free
          </Link>
          <Link
            href="/prototypes"
            className="w-full sm:w-auto px-8 py-3.5 bg-white/5 text-white text-sm font-semibold rounded-full border border-white/10 hover:bg-white/10 transition-all"
          >
            Explore prototypes
          </Link>
        </div>
      </div>

      {/* Feature grid */}
      <div className="mt-32 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        {/* Feature 1 */}
        <div className="relative group p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-6">
            <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Upload anything</h3>
          <p className="text-muted-foreground">From Figma prototypes to early staging URLs. Present your idea clearly with screenshots and context.</p>
        </div>

        {/* Feature 2 */}
        <div className="relative group p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-6">
            <svg className="h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Structured feedback</h3>
          <p className="text-muted-foreground">Collect ratings, usability scores, and detailed comments. Stop guessing what users think.</p>
        </div>

        {/* Feature 3 */}
        <div className="relative group p-6 rounded-2xl bg-white/[0.02] border border-white/10 hover:bg-white/[0.04] transition-all overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-6">
            <svg className="h-6 w-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Insights dashboard</h3>
          <p className="text-muted-foreground">View beautiful charts of your prototype&apos;s performance, track visitors, and find patterns in feedback.</p>
        </div>
      </div>
    </div>
  );
}
