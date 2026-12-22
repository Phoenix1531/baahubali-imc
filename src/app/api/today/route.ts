import { dayKeyAt } from '@/game/levels';

// The day by the server's clock, so changing the device date can't release tomorrow's levels.
export function GET() {
  return Response.json({ day: dayKeyAt() }, { headers: { 'Cache-Control': 'no-store' } });
}
