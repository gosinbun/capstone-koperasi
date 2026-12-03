import { BukuKasEntry, UserRole } from '../types';

export function exportLedgerToCSV(
  ledger: BukuKasEntry[],
  role: UserRole,
  fileName = 'Laporan_RAT_Koperasi_Maju_Bersama_2026.csv'
): void {
  const header =
    'Tanggal,ID_Referensi,Modul,Nomor_Anggota,Nama_Anggota,Keterangan,Jenis_Kas,Nominal,Saldo_Berjalan\n';
  const rows = ledger
    .map((r) => {
      const displayName =
        role === 'Ketua' ? `Anggota Terproteksi (${r.nomor_anggota})` : r.anggota;
      return `${r.tanggal},${r.id},"${r.modul}",${r.nomor_anggota},"${displayName}","${r.keterangan}",${r.jenis},${r.nominal},${r.saldo_berjalan}`;
    })
    .join('\n');

  const csvContent = header + rows;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
