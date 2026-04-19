"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";

function TableSeat({
  selected,
  onSelect,
}: {
  selected?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={cn(
        "w-16 h-16 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all",
        selected
          ? "bg-primary text-white shadow-2xl scale-110 ring-4 ring-primary/20"
          : "bg-surface-container hover:bg-surface-container-high",
      )}
      onClick={onSelect}
    >
      <span className="text-[10px] font-bold">T-01</span>
      <span className="text-[8px] opacity-80">4 lugares</span>
    </button>
  );
}

export default function EventSeatSelectionPage() {
  const params = useParams();
  const _eventId = params.id as string;
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const tablePrice = 240;

  return (
    <main className="pt-24 pb-48 px-4 overflow-x-hidden min-h-screen">
      <div className="flex items-center gap-2 mb-8 bg-surface-container-low p-4 rounded-xl">
        <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
        <span className="text-sm font-bold text-secondary uppercase tracking-wider">Vendendo rapido</span>
        <span className="mx-auto" />
        <span className="text-xs font-medium text-on-surface-variant flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">location_on</span>
          Salao principal
        </span>
      </div>

      <section className="relative">
        <div className="flex justify-center gap-6 mb-10 overflow-x-auto pb-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-surface-container-highest" />
            <span className="text-xs font-bold text-on-surface-variant">Disponivel</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-primary shadow-lg" />
            <span className="text-xs font-bold text-on-surface-variant">Selecionado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-tertiary" />
            <span className="text-xs font-bold text-on-surface-variant uppercase">Zona VIP</span>
          </div>
        </div>

        <div className="w-full h-12 bg-on-surface rounded-t-full mb-16 flex items-center justify-center relative overflow-hidden">
          <span className="text-white text-[10px] font-black uppercase tracking-[0.5em] opacity-50">Palco</span>
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-primary/20 blur-lg" />
        </div>

        <div className="grid grid-cols-4 gap-y-12 gap-x-6 justify-items-center relative">
          <TableSeat selected onSelect={() => setSelectedTable("table-1")} />
          <TableSeat onSelect={() => setSelectedTable("table-2")} />
          <TableSeat onSelect={() => setSelectedTable("table-3")} />
          <TableSeat onSelect={() => setSelectedTable("table-4")} />
        </div>
      </section>

      {selectedTable && (
        <div className="mt-20 p-6 bg-surface-container rounded-xl">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-bold text-lg leading-tight">Mesa T-01</h3>
              <p className="text-sm text-on-surface-variant">Mezanino central</p>
            </div>
            <span className="bg-primary-container text-white px-3 py-1 rounded-full text-xs font-black">${tablePrice.toFixed(2)}</span>
          </div>
          <div className="space-y-3">
            <button className="w-full py-4 kinetic-gradient text-white rounded-xl font-bold flex items-center justify-center gap-2 group">
              Selecionar mesa completa (4 lugares)
              <span className="material-symbols-outlined text-lg group-active:translate-x-1 transition-transform">arrow_forward</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
