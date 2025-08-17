import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { imageUrl } = await req.json();
    
    if (!imageUrl) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 });
    }

    const falApiKey = process.env.FAL_API_KEY;
    if (!falApiKey) {
      return NextResponse.json({ error: 'FAL API key not configured' }, { status: 500 });
    }

    // Download and convert image to base64
    const imageResponse = await fetch(imageUrl);
    const imageBuffer = await imageResponse.arrayBuffer();
    const base64String = Buffer.from(imageBuffer).toString('base64');
    const dataURL = `data:image/jpeg;base64,${base64String}`;

    const requestBody = {
      prompt: "Simplify to white-black line drawing with simple and thick line and curve. remove background and focus character only and place the character to center of image. remove and ignore all texture, shading, lighting and reflections. Only white and black are allowed. no other colors. all lines should be thick and black (rgb 0,0,0)",
      image_url: dataURL,
      guidance_scale: 3.5,
      num_images: 1,
      image_size: {
        width: 1024,
        height: 1024
      },
      sync_mode: true,
      aspect_ratio: "1:1"
    };

    const response = await fetch('https://fal.run/fal-ai/flux-pro/kontext', {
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
    console.error('Generate sketch from image error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}