/** "updated 5 min ago" from an ISO date. */
export function since(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "updated just now";
  if (minutes < 60) return `updated ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `updated ${hours} h ago` : `updated ${Math.round(hours / 24)} d ago`;
}
