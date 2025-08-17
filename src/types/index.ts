export interface ImageSearchResult {
  id: string;
  position: number;
  title: string;
  thumbnailURL: string;
  originalURL: string;
  originalWidth: number;
  originalHeight: number;
  source: string;
  link: string;
}

export interface SketchGenerationState {
  step: 'input' | 'imageSelect' | 'loading' | 'result';
  prompt: string;
  searchResults: ImageSearchResult[];
  selectedImage?: string;
  generatedSketch?: string;
  isCharacter?: boolean;
  error?: string;
}