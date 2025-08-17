import { NextRequest, NextResponse } from 'next/server';
import type { ImageSearchResult } from '../../../types';

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const serpApiKey = process.env.SERP_API_KEY;
    if (!serpApiKey) {
      return NextResponse.json({ error: 'SERP API key not configured' }, { status: 500 });
    }

    const params = new URLSearchParams({
      engine: 'google_images',
      q: query,
      api_key: serpApiKey,
      ijn: '0',
      safe: 'active',
      num: '20'
    });

    const response = await fetch(`https://serpapi.com/search?${params}`);
    const data = await response.json();

    console.log('SERP API Response:', JSON.stringify(data, null, 2));

    if (data.error) {
      console.error('SERP API Error:', data.error);
      return NextResponse.json({ error: data.error }, { status: 500 });
    }

    const results: ImageSearchResult[] = (data.images_results || [])
      .map((item: Record<string, unknown>, index: number) => ({
        id: `${index}`,
        position: item.position || index,
        title: item.title || '',
        thumbnailURL: item.thumbnail || '',
        originalURL: item.original || '',
        originalWidth: item.original_width || 0,
        originalHeight: item.original_height || 0,
        source: item.source || '',
        link: item.link || ''
      }))
      .filter((item: ImageSearchResult) => item.thumbnailURL && item.originalURL);

    console.log('Processed results:', results.slice(0, 3));

    return NextResponse.json(results);
  } catch (error) {
    console.error('Search images error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
