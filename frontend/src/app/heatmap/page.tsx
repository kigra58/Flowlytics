'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { HeatmapCanvas } from '@/components/heatmap/HeatmapCanvas';
import { useHeatmap } from '@/hooks/useHeatmap';
import { Skeleton } from '@/components/ui/Skeleton';
import { Search } from 'lucide-react';

const SAMPLE_URLS = [
  'http://localhost:3000/',
  'http://localhost:3000/about',
  'http://localhost:3000/contact',
];

export default function HeatmapPage() {
  const [inputUrl, setInputUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState('');

  const { data, isLoading, error } = useHeatmap(activeUrl);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) setActiveUrl(inputUrl.trim());
  };

  return (
    <div>
      <Header title="Click Heatmap" subtitle="Visualize where users click on your pages" />
      <div className="p-6 space-y-6">
        <Card>
          <form onSubmit={handleSubmit} className="flex gap-3">
            <input
              type="url"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="Enter page URL (e.g. http://localhost:3000/)"
              className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
            />
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors"
            >
              <Search size={16} />
              Load Heatmap
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-2">
            {SAMPLE_URLS.map((url) => (
              <button
                key={url}
                onClick={() => { setInputUrl(url); setActiveUrl(url); }}
                className="px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {url}
              </button>
            ))}
          </div>
        </Card>

        {activeUrl && (
          <Card padding={false}>
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{activeUrl}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {data?.clicks?.length ?? 0} click clusters
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-500 rounded-full inline-block" /> High
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-orange-400 rounded-full inline-block" /> Medium
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-blue-400 rounded-full inline-block" /> Low
                </span>
              </div>
            </div>
            <div className="p-4">
              {isLoading ? (
                <Skeleton className="w-full h-96 rounded-xl" />
              ) : error ? (
                <div className="text-center py-12 text-red-500">{error.message}</div>
              ) : !data?.clicks?.length ? (
                <div className="text-center py-16 text-gray-400">
                  <p className="text-3xl mb-2">🖱️</p>
                  <p>No click data for this URL yet</p>
                </div>
              ) : (
                <HeatmapCanvas points={data.clicks} />
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
