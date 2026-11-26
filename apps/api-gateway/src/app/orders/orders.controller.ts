import { Body, Controller, Get, Inject, OnModuleInit, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  CreateOrderRequest,
  ORDER_SERVICE_NAME,
  ORDERS_PACKAGE_NAME,
  OrderServiceClient,
} from '@proto/orders';

@Controller('orders')
export class OrdersController implements OnModuleInit {
  private orderService: OrderServiceClient;

  constructor(@Inject(ORDERS_PACKAGE_NAME) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.orderService = this.client.getService<OrderServiceClient>(ORDER_SERVICE_NAME);
  }

  @Get()
  findAll() {
    return this.orderService.listOrders({});
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.getOrder({ id });
  }

  @Post()
  create(@Body() body: CreateOrderRequest) {
    return this.orderService.createOrder({ items: body.items ?? [] });
  }

  @Post(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.cancelOrder({ id });
  }
}
