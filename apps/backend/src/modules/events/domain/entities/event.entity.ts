export type EventEntityProps = {
  id?: string;
  name: string;
  description?: string | null;
  startsAt: Date;
  totalCapacity: number;
  availableCapacity: number;
  layoutJson?: unknown;
};

export class EventEntity {
  constructor(private readonly props: EventEntityProps) {
    if (props.totalCapacity <= 0) {
      throw new Error("Event total capacity must be positive");
    }

    if (props.availableCapacity < 0) {
      throw new Error("Event available capacity cannot be negative");
    }
  }

  get totalCapacity() {
    return this.props.totalCapacity;
  }

  get availableCapacity() {
    return this.props.availableCapacity;
  }
}
