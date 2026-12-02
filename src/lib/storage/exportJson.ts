import type { MeetData } from '@/types/meet';

function slugifyFileName(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function downloadMeetAsJson(meet: MeetData): void {
  const jsonString = JSON.stringify(meet, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const fileSlug = slugifyFileName(meet.metadata.name || 'resultados-grand-prix-master');
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileSlug || 'resultados-grand-prix-master'}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
