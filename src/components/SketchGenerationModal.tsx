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
    <div className="fixed inset-0 bg-black/5 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl overflow-hidden relative" style={{ width: 'min(80dvh, 720px)', height: 'min(80dvh, 720px)' }}>
        <button
          onClick={handleClose}
          className="absolute top-2 right-2 w-10 h-10 bg-gray-700 hover:bg-gray-600 text-white rounded-full flex items-center justify-center transition-colors z-10"
        >
          <X size={24} />
        </button>

        <div className="p-6 h-full overflow-y-auto">
          {state.step === 'input' && (
            <div className="space-y-6 h-full flex flex-col justify-between">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  무엇을 그려볼까요?
                </h2>
                <p className="text-gray-600">
                  아래 예시를 참고하거나 자유롭게 입력해보세요
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    인기 캐릭터
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {characterExamples.map((example) => (
                      <button
                        key={example}
                        onClick={() => handleExampleClick(example)}
                        className="px-3 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    자유로운 상상
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {generalExamples.map((example) => (
                      <button
                        key={example}
                        onClick={() => handleExampleClick(example)}
                        className="px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        {example}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <textarea
                value={state.prompt}
                onChange={(e) => setState(prev => ({ ...prev, prompt: e.target.value }))}
                placeholder="여기에 그리고 싶은 것을 입력해주세요..."
                className="w-full h-24 p-4 border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:outline-none resize-none text-gray-900 bg-white"
              />

              {state.error && (
                <p className="text-red-500 text-center">{state.error}</p>
              )}

              <button
                onClick={handleGenerate}
                disabled={!state.prompt.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 text-white py-4 rounded-lg font-semibold text-lg transition-colors"
              >
                만들기
              </button>
            </div>
          )}

          {state.step === 'imageSelect' && (
            <div className="h-full flex flex-col">
              <div className="text-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  혹시 이 중에 찾는 이미지가 있나요?
                </h2>
                <p className="text-gray-600">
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
                className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-medium transition-colors"
              >
                상상으로 만들어주세요!
              </button>
            </div>
          )}

          {state.step === 'loading' && (
            <div className="h-full flex flex-col items-center justify-center py-20">
              <Loader2 className="w-16 h-16 text-purple-600 animate-spin mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                스케치를 만들고 있어요
              </h2>
              <p className="text-gray-600">
                잠시만 기다려주세요...
              </p>
            </div>
          )}

          {state.step === 'result' && state.generatedSketch && (
            <div className="space-y-6 h-full flex flex-col justify-between">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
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
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-medium transition-colors"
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
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-medium transition-colors"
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
