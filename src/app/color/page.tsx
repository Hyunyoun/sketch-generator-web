'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { sketchStorage, type Sketch } from '../../lib/storage';

function ColorPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sketch, setSketch] = useState<Sketch | null>(null);

  const sketchId = searchParams.get('id');

  useEffect(() => {
    if (sketchId) {
      const foundSketch = sketchStorage.getSketchById(sketchId);
      setSketch(foundSketch);
    }
  }, [sketchId]);

  const handleGoBack = () => {
    router.push('/');
  };

  if (!sketch) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-pink-400 rounded-full flex items-center justify-center mx-auto">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
            </svg>
          </div>
          <p className="text-slate-600 font-medium">스케치를 찾을 수 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-red-50 to-pink-50 border-b-2 border-red-100">
        <div className="max-w-[1120px] mx-auto px-6 py-5">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleGoBack}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 text-white transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-white">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
                </svg>
              </div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">색칠하기</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1120px] mx-auto p-6">
        <div className="flex items-center justify-center min-h-[calc(100vh-140px)]">
          <div className="w-full max-w-4xl">
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-red-100">
              <div className="aspect-square relative p-8">
                <div className="relative w-full h-full bg-gradient-to-br from-slate-50 to-white rounded-2xl overflow-hidden">
                  <Image
                    src={sketch.imageUrl}
                    alt={sketch.prompt}
                    fill
                    className="object-contain p-4"
                  />
                </div>
              </div>
              <div className="px-8 pb-6">
                <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-2xl p-4">
                  <p className="text-slate-700 font-medium text-center">{sketch.prompt}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ColorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-200 border-t-red-500 mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">로딩 중...</p>
        </div>
      </div>
    }>
      <ColorPageContent />
    </Suspense>
  );
}
