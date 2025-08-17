'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { SketchGenerationState } from '../types';
import { checkIfCharacter, searchImages, generateSketchFromImage, generateSketchFromText, translateText } from '../lib/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSketchGenerated?: (imageUrl: string, prompt: string) => string;
  onRemoveSketch?: (sketchId: string) => void;
}

const characterExamples = ['하츄핑', '헬로 카봇', '도라에몽', '뽀로로', '타요', '슈퍼윙스'];
const generalExamples = ['무지개 하늘', '귀여운 공룡', '우주 로켓', '마법의 성', '바다 친구들'];

export function SketchGenerationModal({ isOpen, onClose, onSketchGenerated, onRemoveSketch }: Props) {
  const router = useRouter();
  const [state, setState] = useState<SketchGenerationState>({
    step: 'input',
    prompt: '',
    searchResults: []
  });
  const [currentSketchId, setCurrentSketchId] = useState<string | null>(null);

  if (!isOpen) return null;

  const resetState = () => {
    setState({
      step: 'input',
      prompt: '',
      searchResults: []
    });
    setCurrentSketchId(null);
  };

  const handleExampleClick = async (example: string) => {
    // 새로운 스케치 생성 시 이전 스케치 삭제
    if (currentSketchId) {
      onRemoveSketch?.(currentSketchId);
    }

    setState(prev => ({ ...prev, prompt: example, step: 'loading', error: undefined }));

    try {
      const isCharacter = await checkIfCharacter(example);
      setState(prev => ({ ...prev, isCharacter }));

      if (isCharacter) {
        const results = await searchImages(example);
        setState(prev => ({
          ...prev,
          step: 'imageSelect',
          searchResults: results
        }));
      } else {
        const translatedPrompt = await translateText(example);
        const sketchUrl = await generateSketchFromText(translatedPrompt);
        setState(prev => ({
          ...prev,
          step: 'result',
          generatedSketch: sketchUrl
        }));
        const sketchId = onSketchGenerated?.(sketchUrl, example);
        setCurrentSketchId(sketchId || null);
      }
    } catch {
      setState(prev => ({
        ...prev,
        step: 'input',
        error: '오류가 발생했습니다. 다시 시도해주세요.'
      }));
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleGenerate = async () => {
    if (!state.prompt.trim()) return;

    // 새로운 스케치 생성 시 이전 스케치 삭제
    if (currentSketchId) {
      onRemoveSketch?.(currentSketchId);
    }

    setState(prev => ({ ...prev, step: 'loading', error: undefined }));

    try {
      const isCharacter = await checkIfCharacter(state.prompt);
      setState(prev => ({ ...prev, isCharacter }));

      if (isCharacter) {
        const results = await searchImages(state.prompt);
        setState(prev => ({
          ...prev,
          step: 'imageSelect',
          searchResults: results
        }));
      } else {
        // 캐릭터가 아닐 때만 번역 후 스케치 생성
        const translatedPrompt = await translateText(state.prompt);
        const sketchUrl = await generateSketchFromText(translatedPrompt);
        setState(prev => ({
          ...prev,
          step: 'result',
          generatedSketch: sketchUrl
        }));
        const sketchId = onSketchGenerated?.(sketchUrl, state.prompt);
        setCurrentSketchId(sketchId || null);
      }
    } catch {
      setState(prev => ({
        ...prev,
        step: 'input',
        error: '오류가 발생했습니다. 다시 시도해주세요.'
      }));
    }
  };

  const handleImageSelect = async (imageUrl: string) => {
    // 새로운 스케치 생성 시 이전 스케치 삭제
    if (currentSketchId) {
      onRemoveSketch?.(currentSketchId);
    }

    setState(prev => ({ ...prev, step: 'loading', selectedImage: imageUrl }));

    try {
      const sketchUrl = await generateSketchFromImage(imageUrl);
      setState(prev => ({
        ...prev,
        step: 'result',
        generatedSketch: sketchUrl
      }));
      const sketchId = onSketchGenerated?.(sketchUrl, state.prompt);
      setCurrentSketchId(sketchId || null);
    } catch {
      setState(prev => ({
        ...prev,
        step: 'imageSelect',
        error: '스케치 생성에 실패했습니다.'
      }));
    }
  };

  const handleNotCharacter = async () => {
    // 새로운 스케치 생성 시 이전 스케치 삭제
    if (currentSketchId) {
      onRemoveSketch?.(currentSketchId);
    }

    setState(prev => ({ ...prev, step: 'loading' }));

    try {
      // "캐릭터 아니에요!" 버튼을 눌렀을 때도 번역 후 스케치 생성
      const translatedPrompt = await translateText(state.prompt);
      const sketchUrl = await generateSketchFromText(translatedPrompt);
      setState(prev => ({
        ...prev,
        step: 'result',
        generatedSketch: sketchUrl
      }));
      const sketchId = onSketchGenerated?.(sketchUrl, state.prompt);
      setCurrentSketchId(sketchId || null);
    } catch {
      setState(prev => ({
        ...prev,
        step: 'imageSelect',
        error: '스케치 생성에 실패했습니다.'
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl overflow-hidden relative shadow-2xl border-4 border-red-100" style={{ width: 'min(80dvh, 720px)', height: 'min(80dvh, 720px)' }}>
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-br from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 text-white rounded-full flex items-center justify-center transition-all duration-200 z-10 shadow-lg hover:shadow-xl transform hover:scale-105"
        >
          <X size={20} />
        </button>

        <div className="p-6 h-full overflow-y-auto">
          {state.step === 'input' && (
            <div className="space-y-8 h-full flex flex-col justify-between">
              <div className="text-center pt-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-pink-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-white">
                    <path d="M3 3h18v18H3z" fill="currentColor" fillOpacity="0.2"/>
                    <path d="M3 3l18 18M21 3L3 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-slate-800 mb-3 tracking-tight">
                  무엇을 그려볼까요?
                </h2>
                <p className="text-slate-600 text-lg">
                  아래 예시를 참고하거나 자유롭게 입력해보세요
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-6 h-6 bg-gradient-to-br from-red-400 to-pink-400 rounded-lg flex items-center justify-center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">
                      인기 캐릭터
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {characterExamples.map((example) => (
                      <button
                        key={example}
                        onClick={() => handleExampleClick(example)}
                        className="px-4 py-3 bg-gradient-to-br from-red-100 to-pink-100 text-red-700 rounded-2xl hover:from-red-200 hover:to-pink-200 transition-all duration-200 font-medium shadow-sm hover:shadow-md transform hover:scale-105"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-white">
                        <circle cx="12" cy="12" r="10" fill="currentColor"/>
                      </svg>
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">
                      자유로운 상상
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {generalExamples.map((example) => (
                      <button
                        key={example}
                        onClick={() => handleExampleClick(example)}
                        className="px-4 py-3 bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 rounded-2xl hover:from-blue-200 hover:to-indigo-200 transition-all duration-200 font-medium shadow-sm hover:shadow-md transform hover:scale-105"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <textarea
                  value={state.prompt}
                  onChange={(e) => setState(prev => ({ ...prev, prompt: e.target.value }))}
                  placeholder="여기에 그리고 싶은 것을 입력해주세요..."
                  className="w-full h-28 p-5 border-3 border-slate-200 rounded-2xl focus:border-red-400 focus:outline-none resize-none text-slate-800 bg-gradient-to-br from-slate-50 to-white text-lg shadow-inner"
                />

                {state.error && (
                  <p className="text-red-500 text-center font-medium">{state.error}</p>
                )}

                <button
                  onClick={handleGenerate}
                  disabled={!state.prompt.trim()}
                  className="w-full bg-gradient-to-r from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 disabled:from-slate-300 disabled:to-slate-400 text-white py-5 rounded-2xl font-bold text-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:shadow-none"
                >
                  만들기
                </button>
              </div>
            </div>
          )}

          {state.step === 'imageSelect' && (
            <div className="h-full flex flex-col">
              <div className="text-center mb-6 pt-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" fill="currentColor"/>
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-3 tracking-tight">
                  혹시 이 중에 찾는 이미지가 있나요?
                </h2>
                <p className="text-slate-600 text-lg">
                  마음에 드는 이미지가 있으면 눌러주세요
                </p>
              </div>

              <div className="flex-1 overflow-y-auto mb-4">
                <div className="grid grid-cols-4 gap-3">
                  {state.searchResults.slice(0, 20).map((result) => (
                  <div
                    key={result.id}
                    className="relative overflow-hidden rounded-lg border-2 border-gray-200 hover:border-purple-500 active:border-purple-600 transition-colors cursor-pointer bg-gray-100 aspect-square"
                    onClick={() => handleImageSelect(result.originalURL)}
                  >
                    <Image
                      src={result.thumbnailURL}
                      alt={result.title}
                      fill
                      className="object-cover"
                      onError={(e) => {
                        console.log('Image failed to load:', result.thumbnailURL);
                        const target = e.currentTarget as HTMLImageElement;
                        target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjI0IiBoZWlnaHQ9IjI0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Im0xNSAxMi0zIDMtMyAzIiBzdHJva2U9IiM2QjczODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=';
                      }}
                      onLoad={() => {
                        console.log('Image loaded successfully:', result.thumbnailURL);
                      }}
                    />
                  </div>
                  ))}
                </div>
              </div>

              {state.error && (
                <p className="text-red-500 text-center mb-4">{state.error}</p>
              )}

              <button
                onClick={handleNotCharacter}
                className="w-full bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                상상으로 만들어주세요!
              </button>
            </div>
          )}

          {state.step === 'loading' && (
            <div className="h-full flex flex-col items-center justify-center py-20">
              <div className="w-20 h-20 bg-gradient-to-br from-red-400 to-pink-400 rounded-3xl flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-3 tracking-tight">
                스케치를 만들고 있어요
              </h2>
              <p className="text-slate-600 text-lg">
                잠시만 기다려주세요...
              </p>
            </div>
          )}

          {state.step === 'result' && state.generatedSketch && (
            <div className="space-y-8 h-full flex flex-col justify-between">
              <div className="text-center pt-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" className="text-white">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h2 className="text-3xl font-bold text-slate-800 mb-3 tracking-tight">
                  스케치가 완성되었어요!
                </h2>
              </div>

              <div className="flex justify-center">
                <div className="relative max-w-full max-h-[420px] aspect-square">
                  <Image
                    src={state.generatedSketch}
                    alt="Generated sketch"
                    fill
                    className="object-contain rounded-lg shadow-lg"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={resetState}
                  className="flex-1 bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  다시 만들기
                </button>
                <button
                  onClick={() => {
                    if (currentSketchId) {
                      router.push(`/color?id=${currentSketchId}`);
                      handleClose();
                    }
                  }}
                  className="flex-1 bg-gradient-to-r from-red-400 to-pink-400 hover:from-red-500 hover:to-pink-500 text-white py-4 rounded-2xl font-bold text-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  색칠하러 가기
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
