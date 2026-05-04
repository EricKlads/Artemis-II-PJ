import { NextResponse } from 'next/server';
import { getAPOD, getNearEarthObjects, ARTEMIS_II_PROFILE } from '@/lib/data/nasaApi';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // 5 min

export async function GET() {
  try {
    const [apod, neos] = await Promise.allSettled([
      getAPOD(),
      getNearEarthObjects(),
    ]);

    return NextResponse.json({
      mission: ARTEMIS_II_PROFILE,
      apod: apod.status === 'fulfilled' ? apod.value : null,
      neos: neos.status === 'fulfilled' ? neos.value : { count: 0, objects: [] },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch NASA data', details: String(error) },
      { status: 500 }
    );
  }
}
