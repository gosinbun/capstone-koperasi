import React from 'react';
import { History } from 'lucide-react';
import { KoreksiInfo } from '../../types';
import { useAppStore } from '../../store/useAppStore';

interface AuditBadgeButtonProps {
  txId: string;
  moduleName: string;
  koreksiInfo: KoreksiInfo | null;
  compact?: boolean;
}

export const AuditBadgeButton: React.FC<AuditBadgeButtonProps> = ({
  txId,
  moduleName,
  koreksiInfo,
  compact = false,
}) => {
  const openAuditModal = useAppStore((s) => s.openAuditModal);

  if (!koreksiInfo) return null;

  return (
    <button
      type="button"
      onClick={() => openAuditModal(txId, moduleName, koreksiInfo)}
      className="mt-1 px-2.5 py-0.5 rounded-full bg-gold hover:bg-cream text-forest font-extrabold text-[10px] inline-flex items-center gap-1 transition"
      title="Klik untuk melihat perbandingan nilai sebelum dan sesudah koreksi"
    >
      <History className="w-3 h-3 shrink-0" />
      <span>{compact ? 'Telah Dikoreksi' : 'Riwayat Koreksi (Lihat Nilai Lama)'}</span>
    </button>
  );
};
