import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateOrderInput } from "@ticket-event-show/contracts";
import { api } from "@/lib/api";
import type { Event, Order } from "@/stores/event-store";

export const queryKeys = {
  events: ["events"] as const,
};

export function useEventsQuery() {
  return useQuery({
    queryKey: queryKeys.events,
    queryFn: () => api<Event[]>("/events"),
  });
}

export function useCreateAndPayOrderMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateOrderInput) => {
      const pending = await api<{ id: string }>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      return api<Order>(`/orders/${pending.id}/pay`, {
        method: "POST",
        body: JSON.stringify({ approved: true }),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.events });
    },
  });
}

export function useInvalidateEvents() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: queryKeys.events });
}
