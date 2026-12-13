import React from 'react';
import { IndianRupee, Package, XCircle } from 'lucide-react';
import { formatINR } from '../../data/mockData';
import type { AdminKpiSummary } from '../../lib/orders/adminService';

interface AdminKpiGridProps {
  kpis: AdminKpiSummary;
}

export const AdminKpiGrid: React.FC<AdminKpiGridProps> = ({ kpis }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* 1. To Pack Now */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-5 sm:p-6 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)]">
        <div>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9963B]">
            To Pack Now
          </p>
          <p className="tabular-price mt-2 font-serif text-4xl font-semibold leading-none text-[#3E0711]">
            {kpis.readyToPackShipCount}
          </p>
        </div>
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E4B765]/50 bg-[#3E0711] text-[#E4B765] shadow-sm">
          <Package className="h-5 w-5" />
        </span>
      </div>

      {/* 2. Total Sales */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-5 sm:p-6 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)]">
        <div>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9963B]">
            Total Sales
          </p>
          <p className="tabular-price mt-2 font-serif text-4xl font-semibold leading-none text-[#3E0711]">
            {formatINR(kpis.confirmedSalesINR)}
          </p>
        </div>
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E4B765]/50 bg-[#3E0711] text-[#E4B765] shadow-sm">
          <IndianRupee className="h-5 w-5" />
        </span>
      </div>

      {/* 3. Cancelled */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E4B765]/60 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EC] p-5 sm:p-6 ring-1 ring-inset ring-[#E4B765]/20 shadow-[0_10px_30px_-12px_rgba(62,7,17,0.12)]">
        <div>
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9963B]">
            Cancelled
          </p>
          <p className="tabular-price mt-2 font-serif text-4xl font-semibold leading-none text-[#3E0711]">
            {kpis.cancelledCount}
          </p>
        </div>
        <span
          className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${
            kpis.cancelledCount > 0
              ? 'border-[#8F1922]/30 bg-[#FEF2F2] text-[#8F1922]'
              : 'border-[#E4B765]/55 bg-[#F5E9DC] text-[#3E0711]'
          }`}
        >
          <XCircle className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
};
