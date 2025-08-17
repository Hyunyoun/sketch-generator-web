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
    const sketches = sketchStorage.getSketches();
    console.log('Loaded sketches:', sketches);
    setUserSketches(sketches);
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
    console.log('Generating sketch:', imageUrl, prompt);
    const newSketch = sketchStorage.addSketch(imageUrl, prompt);
    console.log('New sketch created:', newSketch);
    setUserSketches(prev => {
      const updated = [newSketch, ...prev];
      console.log('Updated sketches:', updated);
      return updated;
    });
    return newSketch.id;
  };

  const handleRemoveSketch = (sketchId: string) => {
    sketchStorage.removeSketch(sketchId);
    setUserSketches(prev => prev.filter(sketch => sketch.id !== sketchId));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-gradient-to-r from-red-50 to-pink-50 border-b-2 border-red-100">
        <div className="max-w-[1120px] mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-todo-red-400 to-todo-pink-400 rounded-xl flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white">
                  <path d="M3 3h18v18H3z" fill="currentColor" fillOpacity="0.2"/>
                  <path d="M3 3l18 18M21 3L3 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <h1 className="text-2xl font-display font-semibold text-slate-800 tracking-tight">TODO 스케치</h1>
            </div>

            <button className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 hover:from-blue-500 hover:to-indigo-600 flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
              <svg
                width="28"
                height="28"
                viewBox="0 0 40 40"
                fill="none"
                className="text-white"
              >
                {/* 귀여운 아기 얼굴 */}
                <circle cx="20" cy="20" r="16" fill="currentColor" fillOpacity="0.9"/>

                {/* 눈 */}
                <circle cx="15" cy="17" r="2" fill="#1e293b"/>
                <circle cx="25" cy="17" r="2" fill="#1e293b"/>

                {/* 볼터치 */}
                <circle cx="12" cy="20" r="1.5" fill="#f983bb" fillOpacity="0.8"/>
                <circle cx="28" cy="20" r="1.5" fill="#f983bb" fillOpacity="0.8"/>

                {/* 웃는 입 */}
                <path
                  d="M15 25c1.5 1.5 3 2.5 5 2.5s3.5-1 5-2.5"
                  stroke="#1e293b"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1120px] mx-auto bg-gradient-to-b from-slate-50 to-white px-6 py-8 space-y-10">
        {/* 내 스케치 섹션 */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-gradient-to-br from-red-400 to-pink-400 rounded-lg flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
              </svg>
            </div>
            <h2 className="text-2xl font-display font-semibold text-slate-800 tracking-tight">내 작품 ({userSketches.length})</h2>
          </div>

          <div className="overflow-x-auto">
            <div className="flex space-x-4 pb-4">
              {/* + 버튼 */}
              <div className="flex-none">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-32 h-32 bg-gradient-to-br from-red-50 to-pink-50 hover:from-todo-red-400/20 hover:to-todo-pink-400/20 border-2 border-dashed border-todo-red-400/40 hover:border-todo-red-400 rounded-2xl flex items-center justify-center transition-all duration-200 group shadow-sm hover:shadow-md transform hover:scale-105"
                >
                  <Plus
                    size={48}
                    className="text-todo-red-400 group-hover:text-todo-red-500 transition-colors"
                  />
                </button>
              </div>

              {/* 사용자 스케치들 */}
              {userSketches.map((sketch) => (
                <div key={sketch.id} className="flex-none">
                  <div
                    className="w-32 h-32 bg-white rounded-2xl border-2 border-slate-200 hover:border-todo-pink-400 transition-all duration-200 cursor-pointer overflow-hidden group relative shadow-sm hover:shadow-lg transform hover:scale-105"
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
              
              {/* 빈 상태 메시지 */}
              {userSketches.length === 0 && (
                <div className="flex-none">
                  <div className="w-32 h-32 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl border-2 border-slate-200 flex items-center justify-center">
                    <p className="text-slate-500 text-sm text-center px-2">첫 작품을<br/>만들어보세요!</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 다른 카테고리들 */}
        {categories.map((category, index) => {
          const gradients = [
            'from-blue-400 to-indigo-500',
            'from-green-400 to-emerald-500',
            'from-purple-400 to-violet-500',
            'from-orange-400 to-amber-500'
          ];
          return (
            <div key={category.title} className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className={`w-6 h-6 bg-gradient-to-br ${gradients[index]} rounded-lg flex items-center justify-center`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
                    <circle cx="12" cy="12" r="10" fill="currentColor"/>
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{category.title}</h2>
              </div>

            <div className="overflow-x-auto">
              <div className="flex space-x-4 pb-4">
                {category.items.map((_, itemIndex) => (
                  <div key={itemIndex} className="flex-none">
                    <div className="w-32 h-32 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl border-2 border-slate-200 hover:border-slate-300 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md transform hover:scale-105 flex items-center justify-center">
                      <div className={`w-8 h-8 bg-gradient-to-br ${gradients[index]} rounded-full opacity-30`}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            </div>
          );
        })}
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
