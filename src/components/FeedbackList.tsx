type FeedbackProps = {
  feedbacks: {
    id: string;
    rating: number;
    comment: string;
    usabilityScore: number;
    suggestions: string;
    createdAt: Date;
    user: { name: string; role: string };
  }[];
};

export default function FeedbackList({ feedbacks }: FeedbackProps) {
  if (feedbacks.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
        <p className="text-muted-foreground">No feedback yet. Be the first!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedbacks.map((feedback) => (
        <div key={feedback.id} className="bg-black/40 border border-white/5 rounded-xl p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold border border-blue-500/30">
                {feedback.user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h4 className="font-medium text-white">{feedback.user.name}</h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{new Date(feedback.createdAt).toLocaleDateString()}</span>
                  <span>&bull;</span>
                  <span className="text-blue-400">{feedback.user.role === 'TESTER' ? 'Tester' : 'Founder'}</span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-1">
              <div className="flex text-yellow-500 text-sm">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className={`w-4 h-4 ${i < feedback.rating ? 'fill-current' : 'text-gray-600'}`} viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-xs text-gray-500">Usability: {feedback.usabilityScore}/5</span>
            </div>
          </div>
          
          <div className="pl-13 text-gray-300 text-sm space-y-3">
            <p className="whitespace-pre-wrap">{feedback.comment}</p>
            
            {feedback.suggestions && (
              <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-md">
                <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Suggestions</h5>
                <p className="text-sm text-emerald-100/80">{feedback.suggestions}</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
