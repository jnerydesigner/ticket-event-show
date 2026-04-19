export type TableStatus = "AVAILABLE" | "RESERVED" | "SOLD";

export type TableEntityProps = {
  id?: string;
  eventId: string;
  zoneId: string;
  tableNumber: string;
  seats: number;
  status: TableStatus;
};

export class TableEntity {
  constructor(private readonly props: TableEntityProps) {
    if (props.seats <= 0) {
      throw new Error("Table seats must be positive");
    }
  }

  get seats() {
    return this.props.seats;
  }

  get status() {
    return this.props.status;
  }

  ensureCanSell() {
    if (this.props.status !== "AVAILABLE" && this.props.status !== "RESERVED") {
      throw new Error("Table cannot be sold");
    }
  }
}
