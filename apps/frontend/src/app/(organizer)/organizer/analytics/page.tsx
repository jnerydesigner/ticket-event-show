"use client";

import { useMemo, useState } from "react";
import { useEventsQuery } from "@/lib/queries";
import { useEventStore } from "@/stores/event-store";

function StatCard({
  label,
  value,
  trend,
  icon,
}: {
  label: string;
  value: string | number;
  trend?: string;
  icon: string;
}) {
  return (
    <div className="bg-surface-container-low p-8 rounded-[1.5rem] flex flex-col justify-between relative overflow-hidden group">
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />
      <div>
        <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest font-bold">{label}</span>
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-5xl font-black text-primary tracking-tighter">{value}</span>
          {trend && (
            <span className="text-secondary font-bold text-sm flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">trending_up</span>
              {trend}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function TierBar({ label, value, color }: { label: string; value: string; color: string }) {
  const width = Number(value.replace(/[^0-9]/g, "")) / 100;
  return (
    <div className="group cursor-default">
      <div className="flex justify-between items-center mb-2">
        <span className="font-bold text-sm">{label}</span>
        <span className="text-on-surface-variant text-sm font-label">{value}</span>
      </div>
      <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${Math.min(width, 100)}%` }} />
      </div>
    </div>
  );
}

export default function OrganizerAnalyticsPage() {
  const { selectedEventId, setSelectedEventId } = useEventStore();
  const eventsQuery = useEventsQuery();
  const events = eventsQuery.data ?? [];
  const [timeRange, setTimeRange] = useState("7");

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? events[0],
    [events, selectedEventId],
  );

  return (
    <div className="p-6 md:p-10 space-y-10">
      {/* Hero Title Section */}
      <section className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <span className="text-on-surface-variant font-label text-sm uppercase tracking-[0.2em] font-bold">Visao geral de analises</span>
          <h2 className="text-4xl md:text-5xl font-black text-on-surface tracking-tighter mt-2">Ritmo de vendas</h2>
        </div>
        <div className="flex gap-3 bg-surface-container-high p-1.5 rounded-xl">
          <button
            className="flex items-center gap-2 px-6 py-2 bg-white rounded-lg shadow-sm text-sm font-bold text-primary"
            onClick={() => setTimeRange("7")}
          >
            <span className="material-symbols-outlined text-base">calendar_view_week</span>
            Ultimos 7 dias
          </button>
          <button
            className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            onClick={() => setTimeRange("30")}
          >
            <span className="material-symbols-outlined text-base">calendar_month</span>
            Ultimos 30 dias
          </button>
        </div>
      </section>

      {/* Bento Grid Stats */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="col-span-1 md:col-span-2 bg-surface-container-low p-8 rounded-[1.5rem] flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors" />
          <div>
            <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest font-bold">Receita total</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-5xl font-black text-primary tracking-tighter">$142,890</span>
              <span className="text-secondary font-bold text-sm flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">trending_up</span>
                +12.4%
              </span>
            </div>
          </div>
          <div className="mt-8">
            <div className="flex justify-between mb-2">
              <span className="text-xs text-on-surface-variant">Progresso da meta</span>
              <span className="text-xs font-bold">Meta de $200.000</span>
            </div>
            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
              <div className="h-full kinetic-gradient w-[72%] rounded-full" />
            </div>
          </div>
        </div>

        <div className="bg-surface-container p-8 rounded-[1.5rem] flex flex-col justify-between">
          <div>
            <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest font-bold">Ingressos vendidos</span>
            <h3 className="text-4xl font-black text-on-surface mt-2">1,248</h3>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <div className="flex -space-x-3">
              <div className="h-8 w-8 rounded-full bg-primary-fixed text-primary text-[10px] font-bold flex items-center justify-center border-2 border-surface">
                +1.2k
              </div>
            </div>
            <span className="text-xs text-on-surface-variant">Compradores ativos</span>
          </div>
        </div>

        <div className="bg-surface-bright p-8 rounded-[1.5rem] flex flex-col justify-between">
          <div>
            <span className="text-on-surface-variant font-label text-xs uppercase tracking-widest font-bold">Ocupacao</span>
            <h3 className="text-4xl font-black text-on-surface mt-2">86%</h3>
          </div>
          <div className="flex items-center gap-2 text-secondary font-bold text-xs mt-4">
            <div className="h-2 w-2 rounded-full bg-secondary animate-pulse" />
            Vendendo rapido
          </div>
        </div>
      </section>

      {/* Main Chart Area */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Trend */}
        <div className="lg:col-span-2 bg-surface-container-low rounded-[2rem] p-10 overflow-hidden relative">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-2xl font-black tracking-tighter">Desempenho de vendas</h3>
              <p className="text-sm text-on-surface-variant">Receita gerada por hora em todos os canais</p>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant hover:text-primary cursor-pointer">more_horiz</span>
          </div>
          {/* Visual Chart Component */}
          <div className="h-64 w-full flex items-end justify-between gap-2">
            {[40, 60, 55, 85, 45, 30, 50, 70, 95, 40, 65, 80].map((height, i) => (
              <div
                key={i}
                className={`w-full rounded-t-xl transition-all duration-300 hover:opacity-80 ${
                  i > 7 ? "kinetic-gradient" : "bg-surface-container-highest"
                }`}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-4 text-[10px] font-bold text-on-surface-variant uppercase tracking-widest px-1">
            <span>08:00</span>
            <span>12:00</span>
            <span>16:00</span>
            <span>20:00</span>
            <span>00:00</span>
          </div>
        </div>

        {/* Revenue Breakdown */}
        <div className="bg-surface-container rounded-[2rem] p-10 flex flex-col justify-between">
          <div>
            <h3 className="text-2xl font-black tracking-tighter mb-8">Distribuicao por categoria</h3>
            <div className="space-y-6">
              <TierBar label="Entrada geral" value="$42.5k" color="bg-primary-container" />
              <TierBar label="Acesso VIP" value="$78.2k" color="bg-primary" />
              <TierBar label="Reserva de mesa" value="$22.1k" color="bg-secondary-fixed-dim" />
            </div>
          </div>
          <div className="bg-white/50 p-6 rounded-2xl mt-8 flex items-center gap-4">
            <span className="material-symbols-outlined text-secondary text-3xl">insights</span>
            <p className="text-xs leading-relaxed text-on-surface-variant">
              Pacotes VIP estao <span className="text-secondary font-bold">24% acima</span> dos eventos anteriores.
              Considere liberar o lote final em breve.
            </p>
          </div>
        </div>
      </section>

      {/* Table Occupancy Grid */}
      <section className="bg-surface-bright rounded-[2.5rem] p-10 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.05)]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h3 className="text-3xl font-black tracking-tighter">Planta ao vivo</h3>
            <p className="text-on-surface-variant mt-1">Disponibilidade e ocupacao das mesas em tempo real</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-surface-container-highest" />
              <span className="text-xs font-bold text-on-surface-variant">Disponivel</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-primary" />
              <span className="text-xs font-bold text-on-surface-variant">Reservado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-secondary" />
              <span className="text-xs font-bold text-on-surface-variant">Check-in</span>
            </div>
          </div>
        </div>

        {/* Venue Map Simulation */}
        <div className="overflow-x-auto">
          <div className="min-w-[800px] grid grid-cols-8 gap-6 p-8 bg-surface-container-low rounded-[2rem]">
            {/* Stage Indicator */}
            <div className="col-span-8 bg-on-surface text-surface text-center py-4 rounded-xl font-black uppercase tracking-[0.4em] text-sm mb-8">
              Area do palco
            </div>

            {/* Sample Table Grid */}
            {["A1", "A2", "A3", "A4", "", "B1", "B2", "B3"].map((table, i) => {
              if (!table) return <div key={i} className="col-span-2 h-20" />;
              const isReserved = table === "A3" || table === "B4" || table === "B5" || table === "B8";
              const isAvailable = !["A3", "B4", "B5", "B8", "B2", "B3"].includes(table);
              return (
                <div
                  key={table}
                  className={`h-20 rounded-2xl flex flex-col items-center justify-center ${
                    isReserved
                      ? "bg-primary text-white opacity-90"
                      : isAvailable
                        ? "bg-secondary text-white shadow-lg"
                        : "bg-surface-container-highest border-2 border-dashed border-outline-variant text-on-surface-variant"
                  }`}
                >
                  <span className="text-[10px] font-bold">{table}</span>
                  <span className="material-symbols-outlined text-xl">
                    {isReserved ? "lock" : isAvailable ? "group" : "add_circle"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
