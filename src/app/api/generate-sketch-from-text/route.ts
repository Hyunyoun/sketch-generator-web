import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const falApiKey = process.env.FAL_API_KEY;
    if (!falApiKey) {
      return NextResponse.json({ error: 'FAL API key not configured' }, { status: 500 });
    }

    // 이제 클라이언트에서 번역된 텍스트를 받으므로 여기서는 번역하지 않음
    const enhancedPrompt = `${prompt}. line drawing for kid's coloring activity. white and black only, simple and thick line. cute and kids friendly, keep it simple with minimal detail. no colors except black line and white background`;

    const requestBody = {
      prompt: enhancedPrompt,
      num_images: 1,
      image_size: {
        width: 1024,
        height: 1024
      },
      guidance_scale: 3.5,
      num_inference_steps: 4,
      sync_mode: true,
      aspect_ratio: "1:1"
    };

    const response = await fetch('https://fal.run/fal-ai/flux-1/schnell', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Key ${falApiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.detail || `FAL API error: ${response.status}` },
        { status: 500 }
      );
    }

    const data = await response.json();

    if (!data.images || !data.images[0] || !data.images[0].url) {
      return NextResponse.json({ error: 'No image generated' }, { status: 500 });
    }

    return NextResponse.json({ imageUrl: data.images[0].url });
  } catch (error) {
    console.error('Generate sketch from text error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
