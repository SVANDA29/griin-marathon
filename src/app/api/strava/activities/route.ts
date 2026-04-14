import { NextRequest, NextResponse } from 'next/server';
import { getAthleteActivities, formatActivity, refreshAccessToken } from '@/lib/strava';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get('strava_access_token')?.value;
  const refreshToken = cookieStore.get('strava_refresh_token')?.value;

  if (!accessToken && refreshToken) {
    try {
      const refreshed = await refreshAccessToken(refreshToken);
      accessToken = refreshed.access_token;
    } catch {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
  }

  if (!accessToken) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const after = searchParams.get('after');
  const before = searchParams.get('before');
  const perPage = parseInt(searchParams.get('per_page') || '10');

  try {
    const raw = await getAthleteActivities(accessToken, after, before, perPage);
    const activities = raw.map(formatActivity);
    return NextResponse.json({ activities });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch activities' }, { status: 500 });
  }
}
