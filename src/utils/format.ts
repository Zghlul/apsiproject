export function formatRp(value: number): string {
  const num = Number(value || 0);
  const abs = Math.abs(Math.round(num));
  const formatted = abs.toLocaleString('id-ID');
  return num < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function formatNumberInput(value: number): string {
  const num = Number(value || 0);
  if (num <= 0) return '';
  return Math.round(num).toLocaleString('id-ID');
}

export function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '--:--';
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatTodayLabel(): string {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSameDay(isoA: string, dateB: Date): boolean {
  const a = new Date(isoA);
  return (
    a.getFullYear() === dateB.getFullYear() &&
    a.getMonth() === dateB.getMonth() &&
    a.getDate() === dateB.getDate()
  );
}

export function isWithinDateRange(iso: string, startDate: string, endDate: string): boolean {
  const d = new Date(iso);
  const localYmd = toDateInputValue(d);
  if (startDate && localYmd < startDate) return false;
  if (endDate && localYmd > endDate) return false;
  return true;
}
