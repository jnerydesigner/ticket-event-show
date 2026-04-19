"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createOrderSchema, type CreateOrderInput } from "@ticket-event-show/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateAndPayOrderMutation, useEventsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useEventStore } from "@/stores/event-store";

function TicketCard({ ticket }: { ticket: { code: string; qrCode: string } }) {
  return (
    <div className="relative">
      <div className="bg-surface-container-highest rounded-t-xl p-8 relative">
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">Evento</p>
            <h3 className="text-2xl font-extrabold tracking-tight leading-none uppercase">Pulso Neon</h3>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-1">Categoria</p>
            <span className="bg-primary text-white text-[10px] px-2 py-1 rounded font-black tracking-widest">MESA VIP</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-y-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Data</p>
            <p className="font-bold text-on-surface">24 de julho de 2024</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-right">Horario</p>
            <p className="font-bold text-on-surface text-right">20:00</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Local</p>
            <p className="font-bold text-on-surface">Arena Starlight</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-right">Assento</p>
            <p className="font-bold text-on-surface text-right">Mesa 04-A</p>
          </div>
        </div>
      </div>
      <div className="flex items-center overflow-hidden">
        <div className="w-6 h-6 -ml-3 rounded-full bg-surface" />
        <div className="flex-grow border-t-4 border-dotted border-surface mx-1" />
        <div className="w-6 h-6 -mr-3 rounded-full bg-surface" />
      </div>
      <div className="bg-surface-container-highest rounded-b-xl p-8 pt-4 flex flex-col items-center">
        <div className="p-4 bg-white rounded-2xl shadow-inner mb-6">
          <img className="w-48 h-48 mix-blend-multiply opacity-90" alt={`QR Code ${ticket.code}`} src={ticket.qrCode} />
        </div>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant mb-4">{ticket.code}</p>
        <div className="w-full flex gap-3">
          <button className="flex-1 bg-surface-container text-primary font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-sm">download</span>
            Baixar
          </button>
          <button className="flex-1 bg-surface-container text-primary font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-sm">share</span>
            Compartilhar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const { selectedEventId, selectedTableId, order, setSelectedTableId, setOrder } = useEventStore();
  const eventsQuery = useEventsQuery();
  const createAndPayOrderMutation = useCreateAndPayOrderMutation();
  const events = eventsQuery.data ?? [];
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState("Comprador POC");
  const [buyerEmail, setBuyerEmail] = useState("comprador@example.com");
  const [paymentMethod, setPaymentMethod] = useState("credit_card");

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? events[0],
    [events, selectedEventId],
  );

  const selectedTable = useMemo(
    () => selectedEvent?.tables.find((t) => t.id === selectedTableId),
    [selectedEvent, selectedTableId],
  );

  const serviceFee = 12.5;
  const ticketPrice = selectedTable ? 450 : 50;
  const total = ticketPrice + serviceFee;

  async function buyUnitTicket() {
    if (!selectedEvent?.ticketTypes[0]) return;

    const parsed = createOrderSchema.safeParse({
      type: "UNIT_TICKET",
      eventId: selectedEvent.id,
      ticketTypeId: selectedEvent.ticketTypes[0].id,
      quantity,
      buyerName,
      buyerEmail,
    });

    if (!parsed.success) return;

    try {
      const paid = await createAndPayOrderMutation.mutateAsync(parsed.data);
      setOrder(paid);
    } catch (err) {
      // Handle error
    }
  }

  async function buyTable() {
    if (!selectedEvent || !selectedTableId) return;

    const parsed = createOrderSchema.safeParse({
      type: "TABLE",
      eventId: selectedEvent.id,
      tableId: selectedTableId,
      buyerName,
      buyerEmail,
    });

    if (!parsed.success) return;

    try {
      const paid = await createAndPayOrderMutation.mutateAsync(parsed.data);
      setOrder(paid);
    } catch (err) {
      // Handle error
    }
  }

  if (order?.tickets && order.tickets.length > 0) {
    return (
      <main className="pt-24 pb-32 px-6 max-w-lg mx-auto space-y-10">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary-container text-on-secondary-container mb-2">
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          </div>
          <h2 className="text-3xl font-black tracking-tight">Pedido confirmado!</h2>
          <p className="text-on-surface-variant max-w-xs mx-auto text-sm">
            Seus ingressos estao prontos. Tambem enviamos uma copia para seu email cadastrado.
          </p>
        </div>

        <div className="space-y-4">
          {order.tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={{ code: ticket.code, qrCode: ticket.qrCode }} />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button className="w-full bg-surface-container-high text-on-surface font-bold py-4 rounded-xl flex items-center justify-center gap-3">
            <span className="material-symbols-outlined">calendar_today</span>
            Adicionar ao calendario
          </button>
          <button className="w-full bg-surface-container-high text-on-surface font-bold py-4 rounded-xl flex items-center justify-center gap-3">
            <span className="material-symbols-outlined">directions</span>
            Ver rota
          </button>
        </div>

        <Button asChild className="w-full kinetic-gradient gap-2 text-white py-5 rounded-xl font-bold text-lg">
          <Link href="/">
            <span className="material-symbols-outlined">arrow_back</span>
            Voltar para eventos
          </Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="pt-24 pb-32 px-6 max-w-lg mx-auto space-y-10">
      {/* Checkout Summary */}
      <section className="space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Resumo do pedido</p>
          <h2 className="text-4xl font-extrabold tracking-tight">Revisar selecao</h2>
        </div>

        {selectedEvent && (
          <div className="relative overflow-hidden rounded-xl bg-surface-container shadow-sm p-1">
            <div className="flex gap-4">
              <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg" />
              <div className="py-2 pr-4 flex flex-col justify-center">
                <h3 className="font-bold text-on-surface leading-tight">{selectedEvent.name}</h3>
                <p className="text-sm text-on-surface-variant">{new Date(selectedEvent.startsAt).toLocaleDateString()}</p>
                <p className="text-xs font-medium text-primary mt-1">Arena Starlight, Los Angeles</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="bg-surface-container-low rounded-xl p-5 flex justify-between items-center">
            <div>
              {selectedTable ? (
                <>
                  <p className="text-sm font-bold">Mesa {selectedTable.tableNumber}</p>
                  <p className="text-xs text-on-surface-variant">{selectedTable.seats} lugares incluidos</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-bold">Entrada geral</p>
                  <p className="text-xs text-on-surface-variant">{quantity} ingresso(s)</p>
                </>
              )}
            </div>
            <p className="text-lg font-black tracking-tighter">${ticketPrice.toFixed(2)}</p>
          </div>
          <div className="bg-surface-container-low rounded-xl p-5 flex justify-between items-center">
            <div>
              <p className="text-sm font-bold">Taxa de servico</p>
              <p className="text-xs text-on-surface-variant">Transacao e entrega digital</p>
            </div>
            <p className="text-sm font-bold text-on-surface-variant">${serviceFee.toFixed(2)}</p>
          </div>
          <div className="pt-4 flex justify-between items-end">
            <p className="text-sm font-medium text-on-surface-variant">Valor total</p>
            <p className="text-5xl font-black tracking-tighter text-primary">${total.toFixed(2)}</p>
          </div>
        </div>

        {/* Buyer Info */}
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Dados do comprador</p>
          <div className="grid gap-3">
            <Label>
              Nome
              <Input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} />
            </Label>
            <Label>
              Email
              <Input value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} />
            </Label>
            {!selectedTable && (
              <Label>
                Quantidade
                <Input min={1} type="number" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              </Label>
            )}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Selecionar forma de pagamento</p>
          <div className="grid grid-cols-1 gap-3">
            <button
              className={cn(
                "flex items-center justify-between p-5 rounded-xl ring-4 transition-all",
                paymentMethod === "credit_card"
                  ? "bg-primary text-white ring-primary/10"
                  : "bg-surface-container-high text-on-surface hover:bg-surface-container-highest",
              )}
              onClick={() => setPaymentMethod("credit_card")}
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined">{paymentMethod === "credit_card" ? "credit_card" : "credit_card"}</span>
                <div className="text-left">
                  <p className="text-sm font-bold">Cartao de credito</p>
                  <p className="text-xs opacity-80">Visa final •••• 8812</p>
                </div>
              </div>
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </button>
            <button
              className={cn(
                "flex items-center justify-between p-5 rounded-xl bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-all group",
                paymentMethod !== "apple_pay" && "opacity-60",
              )}
              onClick={() => setPaymentMethod("apple_pay")}
            >
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">ios</span>
                <div className="text-left">
                  <p className="text-sm font-bold">Apple Pay</p>
                  <p className="text-xs text-on-surface-variant">Checkout rapido com FaceID</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline-variant">radio_button_unchecked</span>
            </button>
          </div>
        </div>

        <button
          className="w-full kinetic-gradient text-white py-5 rounded-xl font-bold text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-3 active:scale-95 transition-transform"
          onClick={selectedTable ? buyTable : buyUnitTicket}
          disabled={createAndPayOrderMutation.isPending}
        >
          {createAndPayOrderMutation.isPending ? "Processando..." : "Finalizar compra"}
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </section>
    </main>
  );
}
