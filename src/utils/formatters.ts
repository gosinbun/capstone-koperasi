import { Anggota, UserRole } from '../types';

export function formatRp(num: number): string {
  const n = Number(num) || 0;
  const sign = n < 0 ? '-' : '';
  return sign + 'Rp ' + Math.abs(Math.round(n)).toLocaleString('id-ID');
}

export function formatGram(num: number): string {
  return (Number(num) || 0).toFixed(4).replace('.', ',') + ' gr';
}

export function maskNIK(nik: string, revealed: boolean): string {
  if (revealed) return nik;
  if (!nik || nik.length < 10) return '340401******0000';
  return nik.slice(0, 6) + '******' + nik.slice(-4);
}

export function formatExecutiveMemberName(
  anggota: Pick<Anggota, 'nama_anggota' | 'nomor_anggota'>,
  role: UserRole
): string {
  if (role === 'Ketua') {
    return `Anggota Terproteksi • ${anggota.nomor_anggota}`;
  }
  return anggota.nama_anggota;
}

export function generateEntityId(prefix: string, existingIds: string[]): string {
  let maxNum = 0;
  existingIds.forEach((id) => {
    const parts = id.split('-');
    const lastPart = parts[parts.length - 1];
    const parsed = parseInt(lastPart, 10);
    if (!Number.isNaN(parsed) && parsed > maxNum) {
      maxNum = parsed;
    }
  });
  return `${prefix}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function getCurrentTimestamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

export function getTodayDateISO(): string {
  return '2024-12-07';
}

export const INDONESIAN_MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export const INDONESIAN_MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agt',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export function formatMonthPeriod(isoDateOrMonthKey: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(isoDateOrMonthKey.trim());
  if (!match) return isoDateOrMonthKey;
  const year = match[1];
  const monthIdx = parseInt(match[2], 10) - 1;
  const monthName = INDONESIAN_MONTH_NAMES[monthIdx] || match[2];
  return `${monthName} ${year}`;
}

function extractNumericOrder(id: string | number): number {
  if (typeof id === 'number') return id;
  const match = /(\d+)$/.exec(id);
  return match ? parseInt(match[1], 10) : 0;
}

export function sortNewestFirst<T>(
  items: T[],
  getDate: (item: T) => string,
  getId: (item: T) => string | number
): T[] {
  return items.slice().sort((a, b) => {
    const dateCmp = (getDate(b) || '').localeCompare(getDate(a) || '');
    if (dateCmp !== 0) return dateCmp;
    return extractNumericOrder(getId(b)) - extractNumericOrder(getId(a));
  });
}
