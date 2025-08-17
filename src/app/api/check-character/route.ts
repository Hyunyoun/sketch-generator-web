import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'Anthropic API key not configured' }, { status: 500 });
    }

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 50,
      messages: [{
        role: 'user',
        content: `"${prompt}"이/가 애니메이션 캐릭터나 만화 캐릭터인가요? 한국의 캐릭터(뽀로로, 베베핀, 하츄핑 등)도 포함해서 판단해주세요. "yes" 또는 "no"로만 답해주세요.`
      }]
    });
    
    const answer = response.content[0].type === 'text' ? response.content[0].text.toLowerCase() : 'no';
    const isCharacter = answer.includes('yes');
    
    return NextResponse.json({ isCharacter });
  } catch (error) {
    console.error('Check character error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}