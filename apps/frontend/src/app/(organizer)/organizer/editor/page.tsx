"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { publishedLayoutSchema } from "@ticket-event-show/contracts";
import { toast } from "sonner";
import {
  FaBan,
  FaCopy,
  FaGem,
  FaHandPaper,
  FaMagic,
  FaMinus,
  FaMousePointer,
  FaPlus,
  FaRegHandPointer,
  FaSave,
  FaSlidersH,
  FaTable,
  FaTheaterMasks,
  FaThLarge,
  FaTrashAlt,
  FaUpload,
  FaUtensils,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { useEventsQuery, useInvalidateEvents } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { useEventStore } from "@/stores/event-store";

const GRID_SIZE = 24;
const DRAFTS_STORAGE_KEY = "ticket-event-show:layout-drafts";
const LAST_DRAFT_STORAGE_KEY = "ticket-event-show:last-layout-draft";

type ElementType =
  | "TABLE"
  | "VIP_ZONE"
  | "STAGE"
  | "OBSTACLE"
  | "DANCE_FLOOR"
  | "RESTAURANT";
type EditorMode = "select" | "pan";

type LayoutElement = {
  id: string;
  type: ElementType;
  label: string;
  fontSize: number;
  seats: number;
  x: number;
  y: number;
  width: number;
  height: number;
  priceCents: number;
};

type LayoutDraft = {
  id: string;
  name: string;
  eventName: string;
  totalCapacity: number;
  elements: LayoutElement[];
  updatedAt: string;
};

type DragState = {
  id: string;
  offsetX: number;
  offsetY: number;
  items: Array<{
    id: string;
    x: number;
    y: number;
  }>;
};

const elementPresets: Record<
  ElementType,
  Omit<LayoutElement, "id" | "x" | "y">
> = {
  DANCE_FLOOR: {
    fontSize: 18,
    height: 17,
    label: "PISTA DE DANCA",
    priceCents: 0,
    seats: 0,
    type: "DANCE_FLOOR",
    width: 30,
  },
  OBSTACLE: {
    fontSize: 12,
    height: 3,
    label: "Bar",
    priceCents: 0,
    seats: 0,
    type: "OBSTACLE",
    width: 5,
  },
  RESTAURANT: {
    fontSize: 13,
    height: 5,
    label: "RESTAURANTE",
    priceCents: 0,
    seats: 0,
    type: "RESTAURANT",
    width: 10,
  },
  STAGE: {
    fontSize: 24,
    height: 7,
    label: "PALCO",
    priceCents: 0,
    seats: 0,
    type: "STAGE",
    width: 22,
  },
  TABLE: {
    fontSize: 12,
    height: 2,
    label: "mesa_01",
    priceCents: 12000,
    seats: 4,
    type: "TABLE",
    width: 2,
  },
  VIP_ZONE: {
    fontSize: 12,
    height: 4,
    label: "VIP",
    priceCents: 0,
    seats: 0,
    type: "VIP_ZONE",
    width: 8,
  },
};

function makeInitialElement(
  id: string,
  type: ElementType,
  label: string,
  x: number,
  y: number,
  width?: number,
  height?: number,
  fontSize?: number,
): LayoutElement {
  return {
    ...elementPresets[type],
    fontSize: fontSize ?? elementPresets[type].fontSize,
    height: height ?? elementPresets[type].height,
    id,
    label,
    width: width ?? elementPresets[type].width,
    x,
    y,
  };
}

function createInitialElements(): LayoutElement[] {
  const elements: LayoutElement[] = [
    makeInitialElement("stage-main", "STAGE", "PALCO", 24, 2, 22, 7, 24),
    makeInitialElement(
      "dance-floor-main",
      "DANCE_FLOOR",
      "PISTA DE DANCA",
      22,
      13,
      30,
      17,
      18,
    ),
    makeInitialElement(
      "restaurant-left-1",
      "RESTAURANT",
      "RESTAURANTE 1",
      1,
      1,
    ),
    makeInitialElement(
      "restaurant-left-2",
      "RESTAURANT",
      "RESTAURANTE 2",
      1,
      7,
    ),
    makeInitialElement(
      "restaurant-left-3",
      "RESTAURANT",
      "RESTAURANTE 3",
      1,
      13,
    ),
    makeInitialElement(
      "restaurant-left-4",
      "RESTAURANT",
      "RESTAURANTE 4",
      1,
      19,
    ),
    makeInitialElement(
      "restaurant-left-5",
      "RESTAURANT",
      "RESTAURANTE 5",
      1,
      25,
    ),
    makeInitialElement(
      "restaurant-right-1",
      "RESTAURANT",
      "RESTAURANTE 1",
      62,
      1,
    ),
    makeInitialElement(
      "restaurant-right-2",
      "RESTAURANT",
      "RESTAURANTE 2",
      62,
      7,
    ),
    makeInitialElement(
      "restaurant-right-3",
      "RESTAURANT",
      "RESTAURANTE 3",
      62,
      13,
    ),
    makeInitialElement(
      "restaurant-right-4",
      "RESTAURANT",
      "RESTAURANTE 4",
      62,
      19,
    ),
    makeInitialElement(
      "restaurant-right-5",
      "RESTAURANT",
      "RESTAURANTE 5",
      62,
      25,
    ),
    makeInitialElement("vip-left", "VIP_ZONE", "MESA VIP", 15, 31, 19, 9, 14),
    makeInitialElement("vip-right", "VIP_ZONE", "MESA VIP", 47, 31, 19, 9, 14),
  ];

  let tableIndex = 1;
  const addTable = (x: number, y: number, seats = 4) => {
    elements.push({
      ...makeInitialElement(
        `table-${tableIndex}`,
        "TABLE",
        `mesa_${String(tableIndex).padStart(2, "0")}`,
        x,
        y,
      ),
      seats,
    });
    tableIndex += 1;
  };

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 5; column += 1) {
      addTable(15 + column * 4, 15 + row * 4);
      addTable(48 + column * 4, 15 + row * 4);
    }
  }

  for (let column = 0; column < 10; column += 1) {
    addTable(16 + column * 5, 33, 6);
    addTable(16 + column * 5, 37, 6);
  }

  return elements;
}

const initialElements = createInitialElements();

function createElementId(type: ElementType) {
  return `${type.toLowerCase()}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function snapToGrid(value: number) {
  return Math.max(0, Math.round(value / GRID_SIZE));
}

function getElementIcon(type: ElementType) {
  switch (type) {
    case "TABLE":
      return <FaTable />;
    case "VIP_ZONE":
      return <FaGem />;
    case "STAGE":
      return <FaTheaterMasks />;
    case "OBSTACLE":
      return <FaBan />;
    case "DANCE_FLOOR":
      return <FaThLarge />;
    case "RESTAURANT":
      return <FaUtensils />;
  }
}

function getElementTitle(type: ElementType) {
  switch (type) {
    case "TABLE":
      return "Mesa";
    case "VIP_ZONE":
      return "Zona VIP";
    case "STAGE":
      return "Palco";
    case "OBSTACLE":
      return "Obstaculo";
    case "DANCE_FLOOR":
      return "Pista";
    case "RESTAURANT":
      return "Restaurante";
  }
}

function getElementLabelPrefix(type: ElementType) {
  switch (type) {
    case "TABLE":
      return "mesa";
    case "VIP_ZONE":
      return "vip_zone";
    case "STAGE":
      return "palco";
    case "OBSTACLE":
      return "obstaculo";
    case "DANCE_FLOOR":
      return "pista";
    case "RESTAURANT":
      return "restaurante";
  }
}

function getNextElementLabel(type: ElementType, elements: LayoutElement[]) {
  const prefix = getElementLabelPrefix(type);
  const nextNumber =
    elements.reduce((highest, element) => {
      if (element.type !== type) return highest;

      const match = element.label.match(new RegExp(`^${prefix}_(\\d+)$`, "i"));

      if (!match) return highest;

      return Math.max(highest, Number(match[1]));
    }, 0) + 1;

  return `${prefix}_${String(nextNumber).padStart(2, "0")}`;
}

function normalizeElement(element: LayoutElement): LayoutElement {
  const preset = elementPresets[element.type];

  return {
    ...element,
    fontSize: element.fontSize ?? preset?.fontSize ?? 12,
    height: element.height ?? preset?.height ?? 3,
    priceCents: element.priceCents ?? preset?.priceCents ?? 0,
    seats: element.seats ?? preset?.seats ?? 0,
    width: element.width ?? preset?.width ?? 3,
  };
}

function ToolbarButton({
  icon,
  label,
  active,
  onClick,
  onDragStart,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  onDragStart?: (event: React.DragEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      className={cn(
        "flex h-9 items-center gap-2 rounded-full border border-outline-variant/20 bg-surface-container-low px-3 text-xs font-bold transition-colors hover:bg-white",
        active && "border-primary bg-white text-primary",
      )}
      draggable
      onClick={onClick}
      onDragStart={onDragStart}
      type="button"
    >
      <span className="text-sm">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

function CanvasElement({
  element,
  selected,
  zoom,
  onPointerDown,
}: {
  element: LayoutElement;
  selected?: boolean;
  zoom: number;
  onPointerDown: (
    event: React.PointerEvent<HTMLButtonElement>,
    element: LayoutElement,
  ) => void;
}) {
  const scale = zoom / 100;
  const sizeStyle = {
    fontSize: element.fontSize,
    height: element.height * GRID_SIZE * scale,
    left: element.x * GRID_SIZE * scale,
    top: element.y * GRID_SIZE * scale,
    width: element.width * GRID_SIZE * scale,
  };

  return (
    <button
      className={cn(
        "absolute flex touch-none select-none items-center justify-center transition-shadow",
        selected && "ring-2 ring-primary ring-offset-2",
        element.type === "TABLE" &&
          "rounded-lg border-2 border-primary bg-white shadow-lg",
        element.type === "VIP_ZONE" &&
          "rounded-xl border-2 border-dashed border-tertiary/40 bg-tertiary/5",
        element.type === "STAGE" &&
          "rounded-xl border-t-4 border-primary bg-slate-900",
        element.type === "OBSTACLE" &&
          "rounded-xl border border-outline-variant bg-surface-container-high",
        element.type === "DANCE_FLOOR" &&
          "rounded-xl border border-primary/20 bg-primary/10",
        element.type === "RESTAURANT" &&
          "rounded-xl border border-tertiary/30 bg-[#3a2618] text-white shadow-inner",
      )}
      onPointerDown={(event) => onPointerDown(event, element)}
      style={sizeStyle}
      type="button"
    >
      {element.type === "TABLE" && (
        <>
          <span className="font-black text-primary">{element.label}</span>
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
            {element.seats}
          </span>
        </>
      )}
      {element.type === "VIP_ZONE" && (
        <span className="font-black uppercase tracking-tight text-tertiary">
          {element.label}
        </span>
      )}
      {element.type === "STAGE" && (
        <span className="text-center font-black uppercase tracking-widest text-white">
          {element.label}
        </span>
      )}
      {element.type === "OBSTACLE" && (
        <span className="font-bold text-on-surface-variant">
          {element.label}
        </span>
      )}
      {element.type === "DANCE_FLOOR" && (
        <span className="text-center font-black uppercase tracking-widest text-primary">
          {element.label}
        </span>
      )}
      {element.type === "RESTAURANT" && (
        <span className="text-center font-black uppercase tracking-widest text-white">
          {element.label}
        </span>
      )}
    </button>
  );
}

function loadDrafts() {
  if (typeof window === "undefined") return [];

  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(DRAFTS_STORAGE_KEY) ?? "[]",
    );
    if (!Array.isArray(parsed)) return [];

    return (parsed as LayoutDraft[]).map((draft) => ({
      ...draft,
      elements: draft.elements.map(normalizeElement),
    }));
  } catch {
    return [];
  }
}

export default function OrganizerEventEditorPage() {
  const {
    selectedEventId,
    message,
    error,
    setSelectedEventId,
    setMessage,
    setError,
  } = useEventStore();
  const eventsQuery = useEventsQuery();
  const invalidateEvents = useInvalidateEvents();
  const events = eventsQuery.data ?? [];
  const canvasRef = useRef<HTMLDivElement>(null);
  const [eventName, setEventName] = useState("Festival Noites Neon");
  const [totalCapacity, setTotalCapacity] = useState(1200);
  const [zoom, setZoom] = useState(50);
  const [mode, setMode] = useState<EditorMode>("select");
  const [activeTool, setActiveTool] = useState<ElementType | null>("TABLE");
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([
    "stage-main",
  ]);
  const [layoutElements, setLayoutElements] =
    useState<LayoutElement[]>(initialElements);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [drafts, setDrafts] = useState<LayoutDraft[]>([]);
  const [currentDraftId, setCurrentDraftId] = useState("");

  useEffect(() => {
    const storedDrafts = loadDrafts();
    const lastDraftId =
      window.localStorage.getItem(LAST_DRAFT_STORAGE_KEY) ?? "";
    const draftToRestore =
      storedDrafts.find((draft) => draft.id === lastDraftId) ?? storedDrafts[0];

    setDrafts(storedDrafts);

    if (draftToRestore) {
      setCurrentDraftId(draftToRestore.id);
      setEventName(draftToRestore.eventName);
      setTotalCapacity(draftToRestore.totalCapacity);
      setLayoutElements(draftToRestore.elements.map(normalizeElement));
      setSelectedElementIds(
        draftToRestore.elements[0]?.id ? [draftToRestore.elements[0].id] : [],
      );
      setMessage("Desenho restaurado.");
    }
  }, []);

  useEffect(() => {
    if (!selectedEventId && events[0]) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId, setSelectedEventId]);

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? events[0],
    [events, selectedEventId],
  );

  useEffect(() => {
    if (!selectedEvent?.layoutJson) return;

    const parsed = publishedLayoutSchema.safeParse(selectedEvent.layoutJson);

    if (!parsed.success) return;

    setEventName(parsed.data.eventName);
    setTotalCapacity(parsed.data.totalCapacity);
    setLayoutElements(parsed.data.elements.map(normalizeElement));
    setSelectedElementIds(
      parsed.data.elements[0]?.id ? [parsed.data.elements[0].id] : [],
    );
    setCurrentDraftId("");
    setMessage("Layout publicado carregado.");
    setError("");
  }, [selectedEvent?.id, selectedEvent?.layoutJson, setError, setMessage]);

  const selectedElement = useMemo(
    () =>
      selectedElementIds.length === 1
        ? (layoutElements.find(
            (element) => element.id === selectedElementIds[0],
          ) ?? null)
        : null,
    [layoutElements, selectedElementIds],
  );

  const selectedElements = useMemo(
    () =>
      layoutElements.filter((element) =>
        selectedElementIds.includes(element.id),
      ),
    [layoutElements, selectedElementIds],
  );

  const blockedSeats = useMemo(
    () =>
      layoutElements.reduce(
        (total, element) =>
          total + (element.type === "TABLE" ? element.seats : 0),
        0,
      ),
    [layoutElements],
  );

  const saveLayoutMutation = useMutation({
    mutationFn: ({ eventId, payload }: { eventId: string; payload: unknown }) =>
      api(`/events/${eventId}/layout`, {
        body: JSON.stringify(payload),
        method: "POST",
      }),
    onSuccess: async () => {
      setMessage("Layout publicado no evento.");
      toast.success("Layout publicado", {
        description: "A estrutura do evento foi atualizada com sucesso.",
      });
      await invalidateEvents();
    },
  });

  function persistDrafts(nextDrafts: LayoutDraft[]) {
    setDrafts(nextDrafts);
    window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(nextDrafts));
  }

  function updateElement(id: string, patch: Partial<LayoutElement>) {
    setLayoutElements((elements) =>
      elements.map((element) =>
        element.id === id
          ? {
              ...element,
              ...patch,
            }
          : element,
      ),
    );
  }

  function addElement(type: ElementType, x = 6, y = 6) {
    const preset = elementPresets[type];
    const element: LayoutElement = {
      ...preset,
      id: createElementId(type),
      label: getNextElementLabel(type, layoutElements),
      x,
      y,
    };

    setLayoutElements((elements) => [...elements, element]);
    setSelectedElementIds([element.id]);
    return element;
  }

  function getCanvasPoint(clientX: number, clientY: number) {
    const canvas = canvasRef.current;

    if (!canvas) return { x: 6, y: 6 };

    const rect = canvas.getBoundingClientRect();
    const scale = zoom / 100;

    return {
      x: snapToGrid((clientX - rect.left + canvas.scrollLeft) / scale),
      y: snapToGrid((clientY - rect.top + canvas.scrollTop) / scale),
    };
  }

  function handleToolbarDragStart(
    event: React.DragEvent<HTMLButtonElement>,
    type: ElementType,
  ) {
    event.dataTransfer.effectAllowed = "copy";
    event.dataTransfer.setData("application/x-layout-element", type);
    event.dataTransfer.setData("text/plain", type);
  }

  function handleCanvasDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function handleCanvasDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();

    const type = event.dataTransfer.getData(
      "application/x-layout-element",
    ) as ElementType;

    if (!type || !elementPresets[type]) return;

    const point = getCanvasPoint(event.clientX, event.clientY);
    addElement(type, point.x, point.y);
    setActiveTool(type);
  }

  function handleCanvasPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (
      event.target !== event.currentTarget ||
      !activeTool ||
      mode !== "select"
    )
      return;

    const canvas = canvasRef.current;

    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scale = zoom / 100;
    const x = snapToGrid(
      (event.clientX - rect.left + canvas.scrollLeft) / scale,
    );
    const y = snapToGrid((event.clientY - rect.top + canvas.scrollTop) / scale);
    addElement(activeTool, x, y);
  }

  function handleElementPointerDown(
    event: React.PointerEvent<HTMLButtonElement>,
    element: LayoutElement,
  ) {
    const canvas = canvasRef.current;

    if (!canvas || mode !== "select") return;

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);

    if (event.shiftKey) {
      setSelectedElementIds((ids) =>
        ids.includes(element.id)
          ? ids.filter((id) => id !== element.id)
          : [...ids, element.id],
      );
      return;
    }

    const activeSelection = selectedElementIds.includes(element.id)
      ? selectedElementIds
      : [element.id];
    setSelectedElementIds(activeSelection);

    const rect = canvas.getBoundingClientRect();
    const scale = zoom / 100;
    setDragState({
      id: element.id,
      items: layoutElements
        .filter((item) => activeSelection.includes(item.id))
        .map((item) => ({
          id: item.id,
          x: item.x,
          y: item.y,
        })),
      offsetX:
        (event.clientX - rect.left + canvas.scrollLeft) / scale -
        element.x * GRID_SIZE,
      offsetY:
        (event.clientY - rect.top + canvas.scrollTop) / scale -
        element.y * GRID_SIZE,
    });
  }

  function handleCanvasPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragState) return;

    const canvas = canvasRef.current;

    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scale = zoom / 100;
    const nextX = snapToGrid(
      (event.clientX - rect.left + canvas.scrollLeft) / scale -
        dragState.offsetX,
    );
    const nextY = snapToGrid(
      (event.clientY - rect.top + canvas.scrollTop) / scale - dragState.offsetY,
    );
    const draggedItem = dragState.items.find(
      (item) => item.id === dragState.id,
    );

    if (!draggedItem) return;

    const deltaX = nextX - draggedItem.x;
    const deltaY = nextY - draggedItem.y;
    const positions = new Map(dragState.items.map((item) => [item.id, item]));

    setLayoutElements((elements) =>
      elements.map((element) => {
        const position = positions.get(element.id);

        if (!position) return element;

        return {
          ...element,
          x: Math.max(0, position.x + deltaX),
          y: Math.max(0, position.y + deltaY),
        };
      }),
    );
  }

  function stopDragging() {
    setDragState(null);
  }

  function removeSelectedElement() {
    if (selectedElementIds.length === 0) return;

    setLayoutElements((elements) =>
      elements.filter((element) => !selectedElementIds.includes(element.id)),
    );
    setSelectedElementIds([]);
  }

  function duplicateSelectedElement() {
    if (selectedElements.length === 0) return;

    const nextElements = [...layoutElements];
    const duplicates = selectedElements.map((element) => {
      const duplicate: LayoutElement = {
        ...element,
        id: createElementId(element.type),
        label: getNextElementLabel(element.type, nextElements),
        x: element.x + 2,
        y: element.y + 2,
      };

      nextElements.push(duplicate);
      return duplicate;
    });

    setLayoutElements(nextElements);
    setSelectedElementIds(duplicates.map((element) => element.id));
  }

  function saveDraft() {
    const now = new Date().toISOString();
    const draft: LayoutDraft = {
      elements: layoutElements,
      eventName,
      id: currentDraftId || createElementId("STAGE"),
      name: `${eventName} layout`,
      totalCapacity,
      updatedAt: now,
    };
    const nextDrafts = drafts.some((item) => item.id === draft.id)
      ? drafts.map((item) => (item.id === draft.id ? draft : item))
      : [draft, ...drafts];

    persistDrafts(nextDrafts);
    setCurrentDraftId(draft.id);
    window.localStorage.setItem(LAST_DRAFT_STORAGE_KEY, draft.id);
    setMessage("Desenho salvo.");
    setError("");
    toast.success("Desenho salvo", {
      description: "Seu rascunho ficou guardado na biblioteca de desenhos.",
    });
  }

  function loadDraft(draftId: string) {
    const draft = drafts.find((item) => item.id === draftId);

    if (!draft) return;

    setCurrentDraftId(draft.id);
    window.localStorage.setItem(LAST_DRAFT_STORAGE_KEY, draft.id);
    setEventName(draft.eventName);
    setTotalCapacity(draft.totalCapacity);
    setLayoutElements(draft.elements.map(normalizeElement));
    setSelectedElementIds(draft.elements[0]?.id ? [draft.elements[0].id] : []);
    setMessage("Desenho carregado.");
    setError("");
  }

  function resetDraft() {
    setCurrentDraftId("");
    window.localStorage.removeItem(LAST_DRAFT_STORAGE_KEY);
    setEventName("Festival Noites Neon");
    setTotalCapacity(1200);
    setLayoutElements(initialElements);
    setSelectedElementIds(["stage-main"]);
    setMessage("Novo draft iniciado.");
    setError("");
  }

  async function publishLayout() {
    if (!selectedEvent) {
      const message = "Selecione ou crie um evento antes de publicar.";
      setError(message);
      toast.error("Nao foi possivel publicar", {
        description: message,
      });
      return;
    }

    const payload = {
      elements: layoutElements,
      eventName,
      nameLayout: eventName,
      publishedAt: new Date().toISOString(),
      totalCapacity,
    };

    const parsed = publishedLayoutSchema.safeParse(payload);

    if (!parsed.success) {
      const message = "Revise os dados do layout antes de publicar.";
      setError(message);
      toast.error("Layout invalido", {
        description: message,
      });
      return;
    }

    try {
      setMessage("");
      setError("");
      await saveLayoutMutation.mutateAsync({
        eventId: selectedEvent.id,
        payload: parsed.data,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro ao publicar layout.";
      setError(message);
      toast.error("Erro ao publicar layout", {
        description: message,
      });
    }
  }

  return (
    <div className="mx-auto max-w-screen-2xl px-6 pb-12">
      <section className="mb-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-primary-container">
              Ferramentas do organizador
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight text-on-surface">
              Configuracao do layout
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              className="gap-2 bg-surface-container-highest text-primary hover:bg-surface-container-high"
              onClick={resetDraft}
              type="button"
              variant="secondary"
            >
              <FaPlus className="text-sm" />
              Novo Desenho
            </Button>
            <Button
              className="gap-2 bg-surface-container-highest text-primary hover:bg-surface-container-high"
              onClick={saveDraft}
              type="button"
              variant="secondary"
            >
              <FaSave className="text-sm" />
              Salvar Desenho
            </Button>
            <Button
              className="kinetic-gradient gap-2 text-white shadow-lg shadow-primary/20"
              disabled={saveLayoutMutation.isPending}
              onClick={publishLayout}
              type="button"
            >
              <FaUpload className="text-sm" />
              {saveLayoutMutation.isPending
                ? "Publicando..."
                : "Publicar Layout"}
            </Button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="space-y-4 rounded-xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)] md:col-span-2">
            <label className="block text-xs font-bold uppercase text-on-surface-variant">
              Identidade do evento
            </label>
            <Input
              className="border-0 bg-surface-container-low font-medium focus:ring-2 focus:ring-primary/20"
              type="text"
              value={eventName}
              onChange={(event) => setEventName(event.target.value)}
            />
          </div>
          <div className="space-y-4 rounded-xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
            <label className="block text-xs font-bold uppercase text-on-surface-variant">
              Biblioteca de desenhos
            </label>
            <Select
              value={currentDraftId}
              onChange={(event) => loadDraft(event.target.value)}
            >
              <option value="">Desenho sem salvar</option>
              {drafts.map((draft) => (
                <option key={draft.id} value={draft.id}>
                  {draft.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-4 rounded-xl bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.02)]">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase text-on-surface-variant">
                Modelo de capacidade
              </label>
              <span className="text-[10px] font-bold uppercase text-secondary">
                Estado sincronizado
              </span>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-primary">
                {Math.max(totalCapacity - blockedSeats, 0)}
              </span>
              <span className="mb-1 text-sm font-medium text-slate-400">
                disponiveis
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="flex min-h-[680px] flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_40px_rgb(0,0,0,0.04)]">
          <div className="flex flex-col gap-4 border-b border-outline-variant/10 bg-surface-container px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex rounded-lg bg-surface-container-high p-1">
                <button
                  className={cn(
                    "rounded-md p-2 text-slate-500 transition-colors",
                    mode === "select" && "bg-white text-primary shadow-sm",
                  )}
                  onClick={() => setMode("select")}
                  type="button"
                >
                  <FaMousePointer />
                </button>
                <button
                  className={cn(
                    "rounded-md p-2 text-slate-500 transition-colors",
                    mode === "pan" && "bg-white text-primary shadow-sm",
                  )}
                  onClick={() => setMode("pan")}
                  type="button"
                >
                  <FaHandPaper />
                </button>
              </div>
              <div className="h-6 w-px bg-outline-variant/30" />
              <ToolbarButton
                active={activeTool === "TABLE"}
                icon={<FaTable />}
                label="Mesa"
                onClick={() =>
                  setActiveTool(activeTool === "TABLE" ? null : "TABLE")
                }
                onDragStart={(event) => handleToolbarDragStart(event, "TABLE")}
              />
              <ToolbarButton
                active={activeTool === "VIP_ZONE"}
                icon={<FaGem />}
                label="Zona VIP"
                onClick={() =>
                  setActiveTool(activeTool === "VIP_ZONE" ? null : "VIP_ZONE")
                }
                onDragStart={(event) =>
                  handleToolbarDragStart(event, "VIP_ZONE")
                }
              />
              <ToolbarButton
                active={activeTool === "STAGE"}
                icon={<FaTheaterMasks />}
                label="Palco"
                onClick={() =>
                  setActiveTool(activeTool === "STAGE" ? null : "STAGE")
                }
                onDragStart={(event) => handleToolbarDragStart(event, "STAGE")}
              />
              <ToolbarButton
                active={activeTool === "OBSTACLE"}
                icon={<FaBan />}
                label="Obstaculo"
                onClick={() =>
                  setActiveTool(activeTool === "OBSTACLE" ? null : "OBSTACLE")
                }
                onDragStart={(event) =>
                  handleToolbarDragStart(event, "OBSTACLE")
                }
              />
              <ToolbarButton
                active={activeTool === "DANCE_FLOOR"}
                icon={<FaThLarge />}
                label="Pista"
                onClick={() =>
                  setActiveTool(
                    activeTool === "DANCE_FLOOR" ? null : "DANCE_FLOOR",
                  )
                }
                onDragStart={(event) =>
                  handleToolbarDragStart(event, "DANCE_FLOOR")
                }
              />
              <ToolbarButton
                active={activeTool === "RESTAURANT"}
                icon={<FaUtensils />}
                label="Restaurante"
                onClick={() =>
                  setActiveTool(
                    activeTool === "RESTAURANT" ? null : "RESTAURANT",
                  )
                }
                onDragStart={(event) =>
                  handleToolbarDragStart(event, "RESTAURANT")
                }
              />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-medium text-slate-400">
                Zoom: {zoom}%
              </span>
              <button
                className="rounded-lg p-1.5 transition-colors hover:bg-surface-container-highest"
                onClick={() => setZoom(Math.max(50, zoom - 25))}
                type="button"
              >
                <FaMinus className="text-sm" />
              </button>
              <button
                className="rounded-lg p-1.5 transition-colors hover:bg-surface-container-highest"
                onClick={() => setZoom(Math.min(200, zoom + 25))}
                type="button"
              >
                <FaPlus className="text-sm" />
              </button>
            </div>
          </div>

          <div
            className={cn(
              "grid-canvas relative flex-1 overflow-auto bg-[#fdfbff] p-12",
              mode === "select" ? "cursor-crosshair" : "cursor-grab",
            )}
            onDragOver={handleCanvasDragOver}
            onDrop={handleCanvasDrop}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
            ref={canvasRef}
          >
            <div
              className="relative h-[980px] w-[1500px]"
              onPointerDown={handleCanvasPointerDown}
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: "top left",
              }}
            >
              {layoutElements.map((element) => (
                <CanvasElement
                  element={element}
                  key={element.id}
                  selected={selectedElementIds.includes(element.id)}
                  zoom={100}
                  onPointerDown={handleElementPointerDown}
                />
              ))}
            </div>
          </div>
        </div>

        <aside className="w-full space-y-6 xl:w-80">
          <div className="rounded-2xl bg-white p-6 shadow-[0_8px_40px_rgb(0,0,0,0.04)]">
            <div className="mb-6 flex items-center gap-2">
              <FaSlidersH className="text-primary" />
              <h3 className="font-bold text-on-surface">
                Propriedades do elemento
              </h3>
            </div>

            {selectedElement ? (
              <div className="space-y-6">
                <div className="flex items-center gap-3 rounded-xl bg-surface-container p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                    {getElementIcon(selectedElement.type)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold">
                      {getElementTitle(selectedElement.type)}
                    </p>
                    <p className="truncate text-[10px] uppercase text-slate-500">
                      ID: {selectedElement.id}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4">
                  <Label>
                    Rotulo visivel
                    <Input
                      value={selectedElement.label}
                      onChange={(event) =>
                        updateElement(selectedElement.id, {
                          label: event.target.value,
                        })
                      }
                    />
                  </Label>
                  {selectedElement.type === "TABLE" && (
                    <Label>
                      Lugares
                      <Input
                        min={1}
                        type="number"
                        value={selectedElement.seats}
                        onChange={(event) =>
                          updateElement(selectedElement.id, {
                            seats: Number(event.target.value),
                          })
                        }
                      />
                    </Label>
                  )}
                  <Label>
                    Tamanho da fonte
                    <Input
                      max={64}
                      min={8}
                      type="number"
                      value={selectedElement.fontSize}
                      onChange={(event) =>
                        updateElement(selectedElement.id, {
                          fontSize: Number(event.target.value),
                        })
                      }
                    />
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Label>
                      X
                      <Input
                        min={0}
                        type="number"
                        value={selectedElement.x}
                        onChange={(event) =>
                          updateElement(selectedElement.id, {
                            x: Number(event.target.value),
                          })
                        }
                      />
                    </Label>
                    <Label>
                      Y
                      <Input
                        min={0}
                        type="number"
                        value={selectedElement.y}
                        onChange={(event) =>
                          updateElement(selectedElement.id, {
                            y: Number(event.target.value),
                          })
                        }
                      />
                    </Label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Label>
                      Largura
                      <Input
                        min={2}
                        type="number"
                        value={selectedElement.width}
                        onChange={(event) =>
                          updateElement(selectedElement.id, {
                            width: Number(event.target.value),
                          })
                        }
                      />
                    </Label>
                    <Label>
                      Altura
                      <Input
                        min={2}
                        type="number"
                        value={selectedElement.height}
                        onChange={(event) =>
                          updateElement(selectedElement.id, {
                            height: Number(event.target.value),
                          })
                        }
                      />
                    </Label>
                  </div>
                  <Label>
                    Preco personalizado
                    <Input
                      min={0}
                      type="number"
                      value={selectedElement.priceCents / 100}
                      onChange={(event) =>
                        updateElement(selectedElement.id, {
                          priceCents: Math.round(
                            Number(event.target.value) * 100,
                          ),
                        })
                      }
                    />
                  </Label>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    className="gap-2 border-error/10 bg-white text-error hover:bg-error/5"
                    onClick={removeSelectedElement}
                    type="button"
                    variant="secondary"
                  >
                    <FaTrashAlt className="text-sm" />
                    Remover elemento
                  </Button>
                  <Button
                    className="gap-2 bg-primary/10 text-primary hover:bg-primary/20"
                    onClick={duplicateSelectedElement}
                    type="button"
                    variant="secondary"
                  >
                    <FaCopy className="text-sm" />
                    Duplicar item
                  </Button>
                </div>
              </div>
            ) : selectedElements.length > 1 ? (
              <div className="space-y-6">
                <div className="rounded-xl bg-surface-container p-4">
                  <p className="text-sm font-bold text-on-surface">
                    {selectedElements.length} elementos selecionados
                  </p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Arraste qualquer item selecionado para mover o grupo.
                  </p>
                </div>
                <div className="grid max-h-44 gap-2 overflow-auto pr-1">
                  {selectedElements.map((element) => (
                    <div
                      className="flex items-center gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-xs"
                      key={element.id}
                    >
                      <span className="text-sm text-primary">
                        {getElementIcon(element.type)}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-bold">
                        {element.label}
                      </span>
                      <span className="text-on-surface-variant">
                        {element.x},{element.y}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    className="gap-2 border-error/10 bg-white text-error hover:bg-error/5"
                    onClick={removeSelectedElement}
                    type="button"
                    variant="secondary"
                  >
                    <FaTrashAlt className="text-sm" />
                    Remover grupo
                  </Button>
                  <Button
                    className="gap-2 bg-primary/10 text-primary hover:bg-primary/20"
                    onClick={duplicateSelectedElement}
                    type="button"
                    variant="secondary"
                  >
                    <FaCopy className="text-sm" />
                    Duplicar grupo
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                <FaRegHandPointer className="mx-auto mb-4 text-4xl" />
                <p className="text-sm">Nenhum elemento selecionado.</p>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-[0_8px_40px_rgb(0,0,0,0.04)]">
            <h3 className="mb-4 font-bold text-on-surface">
              Resumo da estrutura
            </h3>
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Elementos</span>
                <strong>{layoutElements.length}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Mesas</span>
                <strong>
                  {
                    layoutElements.filter((element) => element.type === "TABLE")
                      .length
                  }
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">
                  Lugares bloqueados
                </span>
                <strong>{blockedSeats}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">
                  Evento selecionado
                </span>
                <strong className="max-w-36 truncate">
                  {selectedEvent?.name ?? "Nenhum"}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">
                  Itens selecionados
                </span>
                <strong>{selectedElementIds.length}</strong>
              </div>
            </div>
            {(message || error) && (
              <div className="mt-4 space-y-2">
                {message && (
                  <p className="text-sm text-muted-foreground">{message}</p>
                )}
                {error && <p className="text-sm text-destructive">{error}</p>}
              </div>
            )}
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-indigo-900 p-6 shadow-xl">
            <div className="relative z-10">
              <h4 className="mb-1 text-sm font-bold text-white">
                Desenhos reutilizaveis
              </h4>
              <p className="text-xs leading-relaxed text-indigo-200">
                {drafts.length} estrutura{drafts.length === 1 ? "" : "s"} salva
                {drafts.length === 1 ? "" : "s"}
              </p>
            </div>
            <FaMagic className="absolute -bottom-4 -right-4 text-8xl text-white/10" />
          </div>
        </aside>
      </div>
    </div>
  );
}
