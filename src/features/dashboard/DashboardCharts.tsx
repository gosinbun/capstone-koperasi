import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { DESIGN_TOKENS } from '../../config/tokens';

export const CashflowBarChart: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const chart = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr (Est)', 'Mei (Est)', 'Jun (Est)'],
        datasets: [
          {
            label: 'Kas Masuk (Juta Rp)',
            data: [12.5, 9.8, 14.2, 11.0, 13.4, 15.8],
            backgroundColor: DESIGN_TOKENS.colors.forest,
            borderRadius: 14,
            barPercentage: 0.65,
          },
          {
            label: 'Kas Keluar (Juta Rp)',
            data: [6.0, 3.5, 4.2, 5.0, 3.8, 4.5],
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
  }, []);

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
