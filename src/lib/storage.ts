interface Sketch {
  id: string;
  imageUrl: string;
  prompt: string;
  createdAt: string;
}

const STORAGE_KEY = 'user-sketches';

export const sketchStorage = {
  getSketches(): Sketch[] {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  addSketch(imageUrl: string, prompt: string): Sketch {
    const sketch: Sketch = {
      id: Date.now().toString(),
      imageUrl,
      prompt,
      createdAt: new Date().toISOString()
    };

    const sketches = this.getSketches();
    sketches.unshift(sketch); // 최신 순서로 추가
    
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sketches));
    } catch (error) {
      console.error('Failed to save sketch:', error);
    }

    return sketch;
  },

  getSketchById(id: string): Sketch | null {
    const sketches = this.getSketches();
    return sketches.find(sketch => sketch.id === id) || null;
  },

  removeSketch(id: string): void {
    const sketches = this.getSketches().filter(sketch => sketch.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sketches));
    } catch (error) {
      console.error('Failed to remove sketch:', error);
    }
  }
};

export type { Sketch };