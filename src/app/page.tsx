'use client';

import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Image from 'next/image';
import { SketchGenerationModal } from '@/components/SketchGenerationModal';
import { sketchStorage, type Sketch } from '@/lib/storage';

const categories = [
  { title: '동물', items: Array(8).fill(null) },
  { title: '공룡', items: Array(8).fill(null) },
  { title: '자동차', items: Array(8).fill(null) },
  { title: '공주', items: Array(8).fill(null) }
];

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userSketches, setUserSketches] = useState<Sketch[]>([]);

  useEffect(() => {
    setUserSketches(sketchStorage.getSketches());
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isModalOpen]);

  const handleSketchGenerated = (imageUrl: string, prompt: string) => {
    const newSketch = sketchStorage.addSketch(imageUrl, prompt);
    setUserSketches(prev => [newSketch, ...prev]);
    return newSketch.id;
  };

  const handleRemoveSketch = (sketchId: string) => {
    sketchStorage.removeSketch(sketchId);
    setUserSketches(prev => prev.filter(sketch => sketch.id !== sketchId));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-yellow-100/20">
        <div className="max-w-[1120px] mx-auto px-6 py-4 border-l-2 border-r-2 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">스케치 만들기</h1>

          <button className="w-10 h-10 rounded-full bg-pink-100 hover:bg-pink-200 flex items-center justify-center transition-colors p-0">
            <svg
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              className="text-black"
            >
              {/* 귀여운 아기 얼굴 */}
              <circle cx="20" cy="20" r="18" fill="#C8E6C9" stroke="currentColor" strokeWidth="2"/>

              {/* 눈 */}
              <circle cx="15" cy="17" r="2" fill="currentColor"/>
              <circle cx="25" cy="17" r="2" fill="currentColor"/>

              {/* 볼터치 */}
              <circle cx="12" cy="20" r="1.5" fill="#FFB6C1" fillOpacity="0.6"/>
              <circle cx="28" cy="20" r="1.5" fill="#FFB6C1" fillOpacity="0.6"/>

              {/* 웃는 입 */}
              <path
                d="M15 25c1.5 1.5 3 2.5 5 2.5s3.5-1 5-2.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />

              {/* 머리카락 */}
              <path
                d="M13 6c2-1 3-1 7-1s5 0 7 1"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1120px] mx-auto bg-yellow-100/20 px-6 py-8 space-y-8 border-l-2 border-r-2">
        {/* 내 스케치 섹션 */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900">내 스케치</h2>

          <div className="overflow-x-auto">
            <div className="flex space-x-4 pb-4">
              {/* + 버튼 */}
              <div className="flex-none">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-32 h-32 bg-gray-100 hover:bg-gray-200 border-2 border-dashed border-gray-300 hover:border-purple-400 rounded-lg flex items-center justify-center transition-colors group"
                >
                  <Plus
                    size={64}
                    className="text-gray-500 group-hover:text-purple-500 transition-colors"
                  />
                </button>
              </div>

              {/* 사용자 스케치들 */}
              {userSketches.map((sketch) => (
                <div key={sketch.id} className="flex-none">
                  <div
                    className="w-32 h-32 bg-gray-100 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors cursor-pointer overflow-hidden group relative"
                    onClick={() => window.location.href = `/color?id=${sketch.id}`}
                  >
                    <Image
                      src={sketch.imageUrl}
                      alt={sketch.prompt}
                      fill
                      className="object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 다른 카테고리들 */}
        {categories.map((category) => (
          <div key={category.title} className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900">{category.title}</h2>

            <div className="overflow-x-auto">
              <div className="flex space-x-4 pb-4">
                {category.items.map((_, itemIndex) => (
                  <div key={itemIndex} className="flex-none">
                    <div className="w-32 h-32 bg-gray-100 rounded-lg border border-gray-200 hover:border-gray-300 transition-colors cursor-pointer">
                      {/* 미래에 예시 스케치들이 들어갈 공간 */}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </main>

      <SketchGenerationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSketchGenerated={handleSketchGenerated}
        onRemoveSketch={handleRemoveSketch}
      />
    </div>
  );
}
