import type { ImageSearchResult } from '../types';

export async function translateText(text: string): Promise<string> {
  const response = await fetch('/api/translate-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  
  if (!response.ok) throw new Error('Translation failed');
  const data = await response.json();
  return data.translatedText;
}

export async function checkIfCharacter(prompt: string): Promise<boolean> {
  const response = await fetch('/api/check-character', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt })
  });
  
  if (!response.ok) throw new Error('Character check failed');
  const data = await response.json();
  return data.isCharacter;
}

export async function searchImages(query: string): Promise<ImageSearchResult[]> {
  const response = await fetch('/api/search-images', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  
  if (!response.ok) throw new Error('Image search failed');
  return response.json();
}

export async function generateSketchFromImage(imageUrl: string): Promise<string> {
  const response = await fetch('/api/generate-sketch-from-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl })
  });
  
  if (!response.ok) throw new Error('Sketch generation failed');
  const data = await response.json();
  return data.imageUrl;
}

export async function generateSketchFromText(prompt: string): Promise<string> {
  const response = await fetch('/api/generate-sketch-from-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt })
  });
  
  if (!response.ok) throw new Error('Sketch generation failed');
  const data = await response.json();
  return data.imageUrl;
}