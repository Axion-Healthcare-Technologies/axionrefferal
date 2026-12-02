export interface Pt { lat: number | null; lng: number | null }
export interface MF extends Pt { services: Record<string, string>; beds_free: number }
export function km(a: Pt, b: Pt): number | null {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return null;
  const r = (x: number) => (x * Math.PI) / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}
/** Service 40 + capacity 25 + department 20 + distance 15. Operational suggestion only. */
export function score(f: MF, svc: string, from: Pt) {
  const st = f.services[svc], k = km(f, from);
  const s = st ? 40 : 0, d = st === 'on' ? 20 : 0, c = f.beds_free >= 5 ? 25 : f.beds_free >= 1 ? 12 : 0;
  const g = k == null ? 0 : Math.round(15 * Math.max(0, 1 - k / 300));
  return { s, c, d, g, km: k == null ? null : Math.round(k), t: s + c + d + g };
}
