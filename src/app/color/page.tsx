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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-500">스케치를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-yellow-100/20">
        <div className="max-w-[1120px] mx-auto px-6 py-4 flex items-center border-l-2 border-r-2">
          <button
            onClick={handleGoBack}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-600 transition-colors mr-4"
          >
            <ArrowLeft size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1120px] mx-auto bg-yellow-100/20 p-6 border-l-2 border-r-2">
        <div className="flex items-center justify-center min-h-[calc(100vh-120px)]">
          <div className="w-full max-w-3xl aspect-square relative">
            <Image
              src={sketch.imageUrl}
              alt={sketch.prompt}
              fill
              className="object-contain rounded-lg shadow-lg bg-white"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ColorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    }>
      <ColorPageContent />
    </Suspense>
  );
}
