// lib/strava.js - Strava API integration

const STRAVA_API_BASE = 'https://www.strava.com/api/v3';

export function getStravaAuthUrl() {
  const clientId = process.env.NEXT_PUBLIC_STRAVA_CLIENT_ID;
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/strava/callback`;
  const scope = 'activity:read_all';
  return `https://www.strava.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}`;
}

export async function refreshAccessToken(refreshToken) {
  const res = await fetch('https://www.strava.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) throw new Error('Token refresh failed');
  return res.json();
}

export async function getAthleteActivities(accessToken, after, before, perPage = 30) {
  const params = new URLSearchParams({ per_page: perPage });
  if (after) params.append('after', Math.floor(new Date(after).getTime() / 1000));
  if (before) params.append('before', Math.floor(new Date(before).getTime() / 1000));

  const res = await fetch(`${STRAVA_API_BASE}/athlete/activities?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error('Failed to fetch activities');
  return res.json();
}

export async function getLatestActivity(accessToken) {
  const activities = await getAthleteActivities(accessToken, null, null, 1);
  return activities[0] || null;
}

export async function getWeekActivities(accessToken, weekStartDate) {
  const start = new Date(weekStartDate);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return getAthleteActivities(accessToken, start.toISOString(), end.toISOString(), 10);
}

export function formatActivity(raw) {
  if (!raw) return null;
  const durationSec = raw.moving_time || 0;
  const hours = Math.floor(durationSec / 3600);
  const minutes = Math.floor((durationSec % 3600) / 60);
  const paceSecPerKm = raw.distance > 0 ? (durationSec / (raw.distance / 1000)) : 0;
  const paceMins = Math.floor(paceSecPerKm / 60);
  const paceSecs = Math.round(paceSecPerKm % 60);

  return {
    id: raw.id,
    name: raw.name,
    type: raw.type,
    sport_type: raw.sport_type,
    date: new Date(raw.start_date_local).toISOString(),
    distanceKm: Math.round((raw.distance / 1000) * 10) / 10,
    durationLabel: hours > 0 ? `${hours}h${String(minutes).padStart(2, '0')}` : `${minutes} min`,
    paceLabel: `${paceMins}'${String(paceSecs).padStart(2, '0')}"`,
    avgHeartRate: raw.average_heartrate ? Math.round(raw.average_heartrate) : null,
    maxHeartRate: raw.max_heartrate ? Math.round(raw.max_heartrate) : null,
    avgCadence: raw.average_cadence ? Math.round(raw.average_cadence * 2) : null,
    elevationGain: raw.total_elevation_gain ? Math.round(raw.total_elevation_gain) : 0,
    isZone2: raw.average_heartrate ? raw.average_heartrate < 135 : false,
  };
}

export function matchActivityToDay(activity, dayType) {
  const typeMap = {
    run: ['Run', 'TrailRun', 'VirtualRun'],
    rowing: ['Rowing', 'VirtualRow'],
    pilates: ['Workout', 'Yoga', 'WeightTraining', 'CoreAndFlexibility'],
  };
  return typeMap[dayType]?.includes(activity.sport_type) || false;
}
