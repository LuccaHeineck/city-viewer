import { log } from 'console';
import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory cache
const cache = new Map();
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes for city details

// Rate limiting
let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 1100; // 1.1 seconds to be safe

export async function getCityDetails(cityId: string) {
  // Check cache first
  const cacheKey = `city:${cityId}`;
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
    `https://wft-geo-db.p.rapidapi.com/v1/geo/cities/${cityId}`,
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await getCityDetails(id);
    console.log(data);
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Get city details error:', error);
    
    if (error instanceof Error && error.message.includes('429')) {
      return NextResponse.json({ 
        error: 'Rate limit exceeded. The API is currently busy. Please refresh the page or try again in a moment.',
        code: 'RATE_LIMIT'
      }, { status: 429 });
    }
    
    return NextResponse.json({ error: 'Failed to get city details' }, { status: 500 });
  }
}
