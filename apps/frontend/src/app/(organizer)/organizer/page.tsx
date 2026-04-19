"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { createEventSchema } from "@ticket-event-show/contracts";
import { toast } from "sonner";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaChartLine,
  FaChevronRight,
  FaCircle,
  FaMagic,
  FaMoneyBillWave,
  FaPlus,
  FaTicketAlt,
  FaTimes,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useEventsQuery, useInvalidateEvents } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { Event } from "@/stores/event-store";
import { useEventStore } from "@/stores/event-store";

type DashboardEvent = {
  id: string;
  name: string;
  date: string;
  location: string;
  status: "Ao vivo" | "Em breve";
  sold: number;
  imageClass: string;
  layoutActionLabel: string;
  onClick?: () => void;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    currency: "BRL",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(value);
}

function formatShortDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(new Date(value));
}

function soldSeats(event: Event) {
  return Math.max(event.totalCapacity - event.availableCapacity, 0);
}

function blockedSeats(event: Event) {
  return event.tables.reduce((total, table) => total + table.seats, 0);
}

function StatCard({
  icon,
  label,
  value,
  footer,
  progress,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  footer: React.ReactNode;
  progress?: number;
}) {
  return (
    <div className="relative min-h-44 overflow-hidden rounded-[1.5rem] bg-[#f2f0fb] p-8 shadow-[0_24px_60px_-30px_rgba(39,35,73,0.35)]">
      <div className="absolute right-8 top-8 text-5xl text-slate-300/70">
        {icon}
      </div>
      <p className="mb-3 text-xs font-black uppercase tracking-[0.22em] text-slate-700">
        {label}
      </p>
      <h3 className="text-5xl font-black tracking-tight text-slate-950">
        {value}
      </h3>
      {progress !== undefined && (
        <div className="mt-8 flex items-center gap-4">
          <div className="h-1 w-40 rounded-full bg-slate-300">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          {footer}
        </div>
      )}
      {progress === undefined && <div className="mt-6">{footer}</div>}
    </div>
  );
}

function EventListItem({ event }: { event: DashboardEvent }) {
  return (
    <button
      className="flex w-full items-center gap-6 rounded-[1.25rem] bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
      onClick={event.onClick}
      type="button"
    >
      <div
        className={cn(
          "grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl text-center text-xs font-black uppercase tracking-[0.25em] text-white",
          event.imageClass,
        )}
      >
        {event.name.split(" ").slice(0, 2).join(" ")}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em]",
              event.status === "Ao vivo"
                ? "bg-emerald-200 text-emerald-900"
                : "bg-amber-800 text-white",
            )}
          >
            {event.status}
          </span>
          <h4 className="truncate text-xl font-black tracking-tight text-slate-950">
            {event.name}
          </h4>
        </div>
        <p className="text-sm font-medium text-slate-600">
          {event.date} - {event.location}
        </p>
      </div>
      <div className="hidden text-center md:block">
        <p className="text-2xl font-black tracking-tight text-slate-950">
          {event.sold.toLocaleString("pt-BR")}
        </p>
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-600">
          vendidos
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden rounded-full bg-primary/10 px-4 py-2 text-xs font-black text-primary lg:inline-flex">
          {event.layoutActionLabel}
        </span>
        <span className="grid h-14 w-14 place-items-center rounded-full bg-[#f5f3fb] text-slate-800">
          <FaChevronRight />
        </span>
      </div>
    </button>
  );
}

function SalesVelocity() {
  const bars = [42, 64, 31, 86, 100];

  return (
    <div className="rounded-[1.5rem] bg-[#e9e7f1] p-10 shadow-[0_32px_70px_-35px_rgba(39,35,73,0.45)]">
      <h3 className="mb-10 text-2xl font-black tracking-tight text-slate-950">
        Ritmo de vendas
      </h3>
      <div className="flex h-36 items-end gap-4">
        {bars.map((height, index) => (
          <div
            className={cn(
              "w-full rounded-t-lg",
              index < 2 && "bg-primary/25",
              index === 2 && "bg-primary/55",
              index === 3 && "bg-primary/75",
              index === 4 && "bg-primary",
            )}
            key={height}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <div className="mt-8 flex justify-between text-[11px] font-black uppercase tracking-[0.25em] text-slate-700">
        <span>Seg</span>
        <span>Ter</span>
        <span>Qua</span>
        <span>Qui</span>
        <span>Sex</span>
      </div>
    </div>
  );
}

export default function OrganizerDashboardPage() {
  const router = useRouter();
  const { selectedEventId, setSelectedEventId } = useEventStore();
  const eventsQuery = useEventsQuery();
  const invalidateEvents = useInvalidateEvents();
  const events = eventsQuery.data ?? [];
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [eventName, setEventName] = useState("Festival Noites Neon");
  const [startsAt, setStartsAt] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    tomorrow.setMinutes(tomorrow.getMinutes() - tomorrow.getTimezoneOffset());
    return tomorrow.toISOString().slice(0, 16);
  });
  const [totalCapacity, setTotalCapacity] = useState(1200);

  useEffect(() => {
    if (!selectedEventId && events[0]) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId, setSelectedEventId]);

  const totals = useMemo(() => {
    const totalCapacity = events.reduce(
      (total, event) => total + event.totalCapacity,
      0,
    );
    const sold = events.reduce((total, event) => total + soldSeats(event), 0);
    const blocked = events.reduce((total, event) => total + blockedSeats(event), 0);
    const revenue = Math.max(sold * 45, blocked * 45);
    const occupancy = totalCapacity > 0 ? Math.round((sold / totalCapacity) * 100) : 78;

    return {
      activeEvents: events.length || 12,
      fastEvents: Math.max(1, Math.min(events.length || 4, 4)),
      occupancy,
      revenue: revenue || 142850,
      sold: sold || 8432,
    };
  }, [events]);

  const dashboardEvents = useMemo<DashboardEvent[]>(() => {
    return events.slice(0, 3).map((event, index) => ({
      date: formatShortDate(event.startsAt),
      id: event.id,
      imageClass: [
        "bg-gradient-to-br from-slate-950 via-indigo-900 to-cyan-600",
        "bg-gradient-to-br from-amber-950 via-stone-700 to-emerald-900",
        "bg-gradient-to-br from-orange-500 via-orange-600 to-amber-700",
      ][index % 3],
      location: "TixFlow Arena",
      layoutActionLabel: event.layoutJson ? "Editar layout" : "Inserir layout",
      name: event.name,
      onClick: () => {
        setSelectedEventId(event.id);
        router.push("/organizer/editor");
      },
      sold: soldSeats(event),
      status: event.availableCapacity > 0 ? "Ao vivo" : "Em breve",
    }));
  }, [events, router, setSelectedEventId]);

  const createEventMutation = useMutation({
    mutationFn: (payload: unknown) =>
      api<{ id: string; name: string }>("/events", {
        body: JSON.stringify(payload),
        method: "POST",
      }),
    onSuccess: async (created) => {
      setSelectedEventId(created.id);
      await invalidateEvents();
      setIsCreateOpen(false);
      toast.success("Evento criado", {
        description: "Agora voce pode inserir o layout do evento.",
      });
    },
  });

  async function createEvent() {
    const parsed = createEventSchema.safeParse({
      name: eventName,
      startsAt: new Date(startsAt),
      totalCapacity,
    });

    if (!parsed.success) {
      toast.error("Revise os dados do evento", {
        description: "Informe nome, data e capacidade validos.",
      });
      return;
    }

    try {
      await createEventMutation.mutateAsync(parsed.data);
    } catch (err) {
      toast.error("Erro ao criar evento", {
        description:
          err instanceof Error ? err.message : "Nao foi possivel persistir o evento.",
      });
    }
  }

  return (
    <section className="mx-auto max-w-screen-2xl px-6 py-10 lg:px-10">
      <div className="mb-14 grid grid-cols-1 gap-8 xl:grid-cols-3">
        <StatCard
          footer={
            <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <span className="rounded-full bg-emerald-200 px-3 py-1 text-xs font-black text-emerald-900">
                +12.5%
              </span>
              com base no mes anterior
            </div>
          }
          icon={<FaMoneyBillWave />}
          label="Vendas projetadas"
          value={formatCurrency(totals.revenue)}
        />
        <StatCard
          footer={
            <div className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <FaCircle className="text-[9px] text-emerald-600" />
              {totals.fastEvents} eventos vendendo rapido
            </div>
          }
          icon={<FaCalendarAlt />}
          label="Eventos ativos"
          value={totals.activeEvents}
        />
        <StatCard
          footer={
            <span className="text-sm font-black text-slate-800">
              {totals.occupancy}% capacidade
            </span>
          }
          icon={<FaTicketAlt />}
          label="Ingressos vendidos"
          progress={totals.occupancy}
          value={totals.sold.toLocaleString("pt-BR")}
        />
      </div>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,2fr)_minmax(320px,0.95fr)]">
        <section className="rounded-[1.75rem] bg-[#f0eef8] p-10">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-3xl font-black tracking-tight text-slate-950">
              Eventos atuais
            </h2>
            <Button
              className="kinetic-gradient gap-2 rounded-xl px-5 font-black text-white shadow-lg shadow-primary/20"
              onClick={() => setIsCreateOpen(true)}
              type="button"
            >
              <FaPlus />
              Criar evento
            </Button>
          </div>
          <div className="space-y-6">
            {dashboardEvents.length > 0 ? (
              dashboardEvents.map((event) => (
                <EventListItem event={event} key={event.id} />
              ))
            ) : (
              <div className="rounded-[1.25rem] bg-white p-10 text-center shadow-sm">
                <p className="text-xl font-black text-slate-950">
                  Nenhum evento cadastrado ainda.
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                  Crie o primeiro evento para persistir no banco e depois inserir
                  o layout de palco, pista, mesas e setores.
                </p>
                <Button
                  className="kinetic-gradient mt-6 gap-2 rounded-xl px-6 font-black text-white"
                  onClick={() => setIsCreateOpen(true)}
                  type="button"
                >
                  <FaPlus />
                  Criar primeiro evento
                </Button>
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-10">
          <SalesVelocity />
          <section className="relative overflow-hidden rounded-[1.75rem] bg-primary p-10 text-white shadow-[0_36px_80px_-36px_rgba(53,37,205,0.9)]">
            <div className="relative z-10 max-w-xs">
              <h3 className="mb-5 text-2xl font-black tracking-tight">
                Precisa planejar?
              </h3>
              <p className="mb-8 text-base leading-relaxed text-white/70">
                Acesse o editor avancado, analises e recursos do organizador.
              </p>
              <Link
                className="inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-black text-primary"
                href="/organizer/editor"
              >
                Explorar editor
                <FaArrowRight />
              </Link>
            </div>
            <FaMagic className="absolute -bottom-8 -right-2 text-[9rem] text-white/15" />
          </section>
        </aside>
      </div>

      {isCreateOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[1.5rem] bg-white p-8 shadow-2xl">
            <div className="mb-8 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-primary">
                  Novo evento
                </p>
                <h3 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
                  Criar evento
                </h3>
              </div>
              <button
                aria-label="Fechar"
                className="grid h-10 w-10 place-items-center rounded-full bg-surface-container text-slate-600 transition hover:bg-surface-container-high"
                onClick={() => setIsCreateOpen(false)}
                type="button"
              >
                <FaTimes />
              </button>
            </div>
            <div className="grid gap-5">
              <Label className="text-slate-700">
                Nome do evento
                <Input
                  className="h-12 rounded-xl bg-surface-container-low"
                  value={eventName}
                  onChange={(event) => setEventName(event.target.value)}
                />
              </Label>
              <Label className="text-slate-700">
                Data e hora
                <Input
                  className="h-12 rounded-xl bg-surface-container-low"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(event) => setStartsAt(event.target.value)}
                />
              </Label>
              <Label className="text-slate-700">
                Capacidade total
                <Input
                  className="h-12 rounded-xl bg-surface-container-low"
                  min={1}
                  type="number"
                  value={totalCapacity}
                  onChange={(event) => setTotalCapacity(Number(event.target.value))}
                />
              </Label>
              <Button
                className="kinetic-gradient mt-2 h-12 gap-2 rounded-xl font-black text-white"
                disabled={createEventMutation.isPending}
                onClick={createEvent}
                type="button"
              >
                <FaPlus />
                {createEventMutation.isPending ? "Criando..." : "Criar evento"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
