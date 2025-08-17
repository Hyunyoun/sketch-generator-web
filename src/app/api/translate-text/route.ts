import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();
    
    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'Anthropic API key not configured' }, { status: 500 });
    }

    // Check if text is likely already English
    if (isLikelyEnglish(text)) {
      return NextResponse.json({ translatedText: text });
    }

    const response = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 100,
      messages: [{
        role: 'user',
        content: `Translate the following text to English. If it's already in English, return it as is. Only return the translation, nothing else: ${text}`
      }]
    });
    
    const translatedText = response.content[0].type === 'text' ? response.content[0].text.trim() : text;
    
    console.log(`✅ Successfully translated: "${text}" -> "${translatedText}"`);
    
    return NextResponse.json({ translatedText });
  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json({ error: 'Translation failed' }, { status: 500 });
  }
}

function isLikelyEnglish(text: string): boolean {
  // Basic heuristic: check if text contains mostly ASCII characters
  const asciiCharCount = text.split('').filter(char => char.charCodeAt(0) < 128).length;
  const totalCharCount = text.replace(/\s/g, '').length;
  
  if (totalCharCount === 0) return true;
  
  const asciiRatio = asciiCharCount / totalCharCount;
  return asciiRatio > 0.9;
}