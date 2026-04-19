import { Injectable } from "@nestjs/common";

@Injectable()
export class HealthcheckService {
  healthCheck(): { status: string } {
    return { status: "OK" };
  }
}
