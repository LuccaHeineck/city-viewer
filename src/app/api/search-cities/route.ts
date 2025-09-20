import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory cache
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Rate limiting
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1100; // 1.1 seconds to be safe

export async function searchCities(name: string) {
  // Check cache first
  const cacheKey = `search:${name.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  // Rate limiting
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  lastRequestTime = Date.now();

  const res = await fetch(
    `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${encodeURIComponent(name)}&limit=8&sort=-population`,
    {
      headers: {
        "X-RapidAPI-Key": process.env.NEXT_PUBLIC_RAPIDAPI_KEY!,
        "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
      },
    }
  );
  
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`GeoDB error: ${res.status} - ${errorText}`);
  }
  
  const data = await res.json();
  
  // Cache the result
  cache.set(cacheKey, {
    data,
    timestamp: Date.now()
  });
  
  return data;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name');
    
    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Name parameter is required (min 2 characters)' }, { status: 400 });
    }

    const data = await searchCities(name);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Search cities error:', error);
    
    if (error instanceof Error && error.message.includes('429')) {
      return NextResponse.json({ 
        error: 'Rate limit exceeded. Please wait a moment and try again.',
        code: 'RATE_LIMIT'
      }, { status: 429 });
    }
    
    return NextResponse.json({ error: 'Failed to search cities' }, { status: 500 });
  }
}