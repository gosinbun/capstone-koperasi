import React, { useEffect, useState } from 'react';
import { useAppStore } from './store/useAppStore';
import { CollapsibleSidebar } from './components/layout/CollapsibleSidebar';
import { AppHeader } from './components/layout/AppHeader';
import { UIStateBanner } from './components/feedback/UIStateBanner';
import { ToastContainer } from './components/feedback/ToastContainer';
import { AuditTrailModal } from './components/feedback/AuditTrailModal';
import { FloatingDemoToolbar } from './components/demo/FloatingDemoToolbar';
import { LoginModal } from './features/auth/LoginModal';
import { DashboardView } from './features/dashboard/DashboardView';
import { MembersView } from './features/members/MembersView';
import { SavingsView } from './features/savings/SavingsView';
import { SavingsFormDrawer } from './features/savings/SavingsFormDrawer';
import { DepositsView } from './features/deposits/DepositsView';
import { LoansView } from './features/loans/LoansView';
import { ArisanView } from './features/arisan/ArisanView';
import { GoldView } from './features/gold/GoldView';
import { SHUView } from './features/shu/SHUView';
import { CashbookView } from './features/cashbook/CashbookView';
import { MemberHistoryView } from './features/memberHistory/MemberHistoryView';
import { ReceiptsView } from './features/receipts/ReceiptsView';
import { ReportsView } from './features/reports/ReportsView';
import { UsersView } from './features/users/UsersView';

export const App: React.FC = () => {
  const currentPage = useAppStore((s) => s.currentPage);
  const refreshLiveGoldPrice = useAppStore((s) => s.refreshLiveGoldPrice);
  const [quickSimpananOpen, setQuickSimpananOpen] = useState(false);

  useEffect(() => {
    void refreshLiveGoldPrice(false);
  }, [refreshLiveGoldPrice]);

  const renderPageContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardView />;
      case 'anggota':
        return <MembersView />;
      case 'simpanan':
        return <SavingsView />;
      case 'tabungan':
        return <DepositsView />;
      case 'pinjaman':
        return <LoansView />;
      case 'arisan':
        return <ArisanView />;
      case 'emas':
        return <GoldView />;
      case 'shu':
        return <SHUView />;
      case 'bukukas':
        return <CashbookView />;
      case 'riwayat':
        return <MemberHistoryView />;
      case 'kwitansi':
        return <ReceiptsView />;
      case 'laporan':
        return <ReportsView />;
      case 'pengguna':
        return <UsersView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen print:min-h-0 flex flex-col bg-canvas print:bg-white text-ink">
      <LoginModal />
      <ToastContainer />
      <AuditTrailModal />
      <FloatingDemoToolbar />

      <div className="flex flex-1 min-h-screen print:min-h-0 print:block">
        <CollapsibleSidebar />

        <div className="flex-1 flex flex-col min-w-0 print:block">
          <AppHeader onQuickTransaction={() => setQuickSimpananOpen(true)} />
          <UIStateBanner />
          <main className="flex-1 p-6 lg:p-8 space-y-6 max-w-[1600px] w-full mx-auto print:p-0 print:m-0 print:max-w-none print:space-y-0">
            {renderPageContent()}
          </main>
        </div>
      </div>

      <SavingsFormDrawer
        isOpen={quickSimpananOpen}
        editingTx={null}
        onClose={() => setQuickSimpananOpen(false)}
      />
    </div>
  );
};
