'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import StarRating from './StarRating';
import { useRouter } from 'next/navigation';

const feedbackSchema = z.object({
  rating: z.number().min(1, 'Please select a rating').max(5),
  usabilityScore: z.number().min(1).max(5),
  comment: z.string().min(10, 'Please provide more detailed feedback (min 10 chars)'),
  suggestions: z.string().optional(),
});

type FeedbackValues = z.infer<typeof feedbackSchema>;

export default function FeedbackForm({ prototypeId }: { prototypeId: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FeedbackValues>({
    resolver: zodResolver(feedbackSchema),
    defaultValues: {
      rating: 0,
      usabilityScore: 3,
      comment: '',
      suggestions: '',
    },
  });

  if (!session) {
    return (
      <div className="bg-black/40 border border-white/10 rounded-xl p-6 text-center">
        <p className="text-gray-400 mb-4">You must be logged in to leave feedback.</p>
        <Link
          href="/login"
          className="inline-block px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-gray-200 transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const onSubmit = async (data: FeedbackValues) => {
    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, prototypeId }),
      });

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(responseData.message || 'Something went wrong');
      }

      setIsSuccess(true);
      reset();
      router.refresh();
      
      // Reset success message after 3 seconds
      setTimeout(() => setIsSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 p-3 rounded-md text-sm text-red-500">
          {error}
        </div>
      )}

      {isSuccess && (
        <div className="bg-emerald-500/10 border border-emerald-500/50 p-4 rounded-md text-sm text-emerald-400 text-center animate-in fade-in slide-in-from-bottom-2">
          Feedback submitted successfully! Thank you.
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">Overall Rating</label>
        <Controller
          name="rating"
          control={control}
          render={({ field }) => (
            <StarRating
              rating={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {errors.rating && <p className="mt-1 text-sm text-red-500">{errors.rating.message}</p>}
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-300">Usability Score</label>
          <Controller
            name="usabilityScore"
            control={control}
            render={({ field }) => (
              <span className="text-sm font-bold text-blue-400">{field.value} / 5</span>
            )}
          />
        </div>
        <Controller
          name="usabilityScore"
          control={control}
          render={({ field }) => (
            <input
              type="range"
              min="1"
              max="5"
              step="1"
              value={field.value}
              onChange={(e) => field.onChange(parseInt(e.target.value))}
              className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          )}
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>Hard to use</span>
          <span>Very intuitive</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">General Comments</label>
        <textarea
          {...register('comment')}
          rows={3}
          className="mt-1 block w-full px-3 py-2 border border-white/10 bg-black/50 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm resize-none"
          placeholder="What did you like? What was confusing?"
        />
        {errors.comment && <p className="mt-1 text-sm text-red-500">{errors.comment.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">
          Suggestions for Improvement <span className="text-muted-foreground font-normal">(Optional)</span>
        </label>
        <textarea
          {...register('suggestions')}
          rows={2}
          className="mt-1 block w-full px-3 py-2 border border-white/10 bg-black/50 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm resize-none"
          placeholder="How could this be better?"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex justify-center py-2.5 px-4 rounded-md shadow-[0_0_20px_-5px_rgba(59,130,246,0.3)] text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all font-semibold"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
      </button>
    </form>
  );
}
