import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { createOrderSchema, paramsIdSchema, payOrderSchema } from "@ticket-event-show/contracts";
import { ZodValidationPipe } from "@common/pipes/zod-validation.pipe";
import { OrdersService } from "@modules/orders/application/use-cases/orders.service";

@Controller("orders")
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  create(@Body(new ZodValidationPipe(createOrderSchema)) body: unknown) {
    return this.orders.create(body as never);
  }

  @Get(":id")
  findById(@Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string }) {
    return this.orders.findById(params.id);
  }

  @Post(":id/pay")
  pay(
    @Param(new ZodValidationPipe(paramsIdSchema)) params: { id: string },
    @Body(new ZodValidationPipe(payOrderSchema)) body: unknown,
  ) {
    return this.orders.pay(params.id, body as never);
  }
}
