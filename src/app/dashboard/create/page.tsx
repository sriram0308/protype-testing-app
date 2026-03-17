'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

const createPrototypeSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  prototypeUrl: z.string().url('Must be a valid URL').or(z.literal('')),
  tags: z.string(),
  status: z.enum(['DRAFT', 'PUBLISHED']),
});

type FormValues = z.infer<typeof createPrototypeSchema>;

export default function CreatePrototypePage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(createPrototypeSchema),
    defaultValues: { status: 'PUBLISHED' },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotDataUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setError('');

    try {
      const tagsArray = data.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);

      const payload = {
        ...data,
        tags: tagsArray,
        screenshot: screenshotDataUrl || undefined,
      };

      const res = await fetch('/api/prototype/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const responseData = await res.json();

      if (!res.ok) {
        throw new Error(responseData.message || 'Something went wrong');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
      <div className="mb-8">
        <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-white mb-4 inline-block tracking-wide">
          &larr; Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-white">Create New Prototype</h1>
        <p className="text-muted-foreground mt-1 text-sm">Upload your design or build to start collecting feedback.</p>
      </div>

      <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 sm:p-8 backdrop-blur-xl">
        <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {error && (
            <div className="bg-red-500/10 border border-red-500/50 p-3 rounded-md text-sm text-red-500">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300">Title</label>
              <input
                {...register('title')}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-white/10 bg-black/50 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="Next-gen AI assistant"
              />
              {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300">Description</label>
              <textarea
                {...register('description')}
                rows={4}
                className="mt-1 block w-full px-3 py-2 border border-white/10 bg-black/50 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="What is the goal of this prototype? What should users test?"
              />
              {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">Prototype URL (External Link)</label>
              <input
                {...register('prototypeUrl')}
                type="url"
                className="mt-1 block w-full px-3 py-2 border border-white/10 bg-black/50 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="https://figma.com/..."
              />
              {errors.prototypeUrl && <p className="mt-1 text-sm text-red-500">{errors.prototypeUrl.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300">Tags (Comma separated)</label>
              <input
                {...register('tags')}
                type="text"
                className="mt-1 block w-full px-3 py-2 border border-white/10 bg-black/50 rounded-md text-white focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="SaaS, AI, Mobile App"
              />
              {errors.tags && <p className="mt-1 text-sm text-red-500">{errors.tags.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-300 mb-2">Primary Screenshot</label>
              <div className="border-2 border-dashed border-white/10 rounded-lg p-6 text-center hover:bg-white/5 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {screenshotDataUrl ? (
                  <div className="flex flex-col items-center">
                    <img src={screenshotDataUrl} alt="Preview" className="h-32 object-contain rounded-md mb-2" />
                    <span className="text-xs text-blue-400">Click to change</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <svg className="w-8 h-8 text-gray-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm text-gray-400">Upload a screenshot (max 2MB)</span>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2 flex items-center gap-3">
              <label className="flex items-center cursor-pointer">
                <div className="relative">
                  <input type="checkbox" className="sr-only" {...register('status')} value="PUBLISHED" />
                  <div className="block bg-black/50 w-10 h-6 border border-white/10 rounded-full"></div>
                  <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${errors.status ? '' : 'transform translate-x-4 bg-blue-500'}`}></div>
                </div>
                <div className="ml-3 text-sm font-medium text-gray-300">
                  Publish immediately
                </div>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-2.5 border border-transparent rounded-md shadow-sm text-sm font-medium text-black bg-white hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
            >
              {isLoading ? 'Creating...' : 'Create Prototype'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
