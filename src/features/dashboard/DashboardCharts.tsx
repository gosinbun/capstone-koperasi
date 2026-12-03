import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { MonthlyCashbookSummary } from '../../types';
import { DESIGN_TOKENS } from '../../config/tokens';

interface CashflowBarChartProps {
  monthlySummaries: MonthlyCashbookSummary[];
  range: 'semester1' | 'fullYear';
}

export const CashflowBarChart: React.FC<CashflowBarChartProps> = ({
  monthlySummaries,
  range,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const sliced = range === 'semester1' ? monthlySummaries.slice(0, 6) : monthlySummaries;
    const labels = sliced.map((m) => m.shortLabel);
    const masukData = sliced.map((m) => Number((m.totalMasuk / 1_000_000).toFixed(2)));
    const keluarData = sliced.map((m) => Number((m.totalKeluar / 1_000_000).toFixed(2)));

    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Kas Masuk (Juta Rp)',
            data: masukData,
            backgroundColor: DESIGN_TOKENS.colors.forest,
            borderRadius: 14,
            barPercentage: 0.65,
          },
          {
            label: 'Kas Keluar (Juta Rp)',
            data: keluarData,
            backgroundColor: DESIGN_TOKENS.colors.sage,
            borderRadius: 14,
            barPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: {
                family: DESIGN_TOKENS.fonts.sans,
                weight: 'bold',
                size: 11,
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: DESIGN_TOKENS.colors.sageGrid },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [monthlySummaries, range]);

  return (
    <div className="h-64 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
};

interface PortfolioDoughnutChartProps {
  totalSimpanan: number;
  totalTabungan: number;
  totalPiutang: number;
}

export const PortfolioDoughnutChart: React.FC<PortfolioDoughnutChartProps> = ({
  totalSimpanan,
  totalTabungan,
  totalPiutang,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const chart = new Chart(canvasRef.current, {
      type: 'doughnut',
      data: {
        labels: ['Simpanan', 'Tabungan', 'Piutang Pinjaman'],
        datasets: [
          {
            data: [totalSimpanan, totalTabungan, totalPiutang],
            backgroundColor: [
              DESIGN_TOKENS.colors.forest,
              DESIGN_TOKENS.colors.sage,
              DESIGN_TOKENS.colors.gold,
            ],
            borderWidth: 2,
            borderColor: DESIGN_TOKENS.colors.surface,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'right',
            labels: {
              font: {
                family: DESIGN_TOKENS.fonts.sans,
                size: 11,
                weight: 'bold',
              },
            },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [totalSimpanan, totalTabungan, totalPiutang]);

  return (
    <div className="h-44 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
};
