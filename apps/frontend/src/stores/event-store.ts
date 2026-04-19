import { create } from "zustand";
import type { PublishedLayout } from "@ticket-event-show/contracts";

export type TicketType = {
  id: string;
  name: string;
  priceCents: number;
};

export type Zone = {
  id: string;
  name: string;
};

export type EventTable = {
  id: string;
  eventId?: string;
  zoneId: string;
  tableNumber: string;
  seats: number;
  status: "AVAILABLE" | "RESERVED" | "SOLD";
};

export type Event = {
  id: string;
  name: string;
  description?: string | null;
  startsAt: string;
  totalCapacity: number;
  availableCapacity: number;
  ticketTypes: TicketType[];
  zones: Zone[];
  tables: EventTable[];
  layoutJson?: PublishedLayout | null;
};

export type OrderTicket = {
  id: string;
  code: string;
  qrCode: string;
};

export type Order = {
  id: string;
  status: string;
  tickets?: OrderTicket[];
};

type EventStore = {
  selectedEventId: string;
  selectedTableId: string;
  order: Order | null;
  message: string;
  error: string;
  setSelectedEventId: (id: string) => void;
  setSelectedTableId: (id: string) => void;
  setOrder: (order: Order | null) => void;
  setMessage: (message: string) => void;
  setError: (error: string) => void;
};

export const useEventStore = create<EventStore>((set) => ({
  selectedEventId: "",
  selectedTableId: "",
  order: null,
  message: "",
  error: "",
  setSelectedEventId: (selectedEventId) => set({ selectedEventId, selectedTableId: "" }),
  setSelectedTableId: (selectedTableId) => set({ selectedTableId }),
  setOrder: (order) => set({ order }),
  setMessage: (message) => set({ message }),
  setError: (error) => set({ error }),
}));
