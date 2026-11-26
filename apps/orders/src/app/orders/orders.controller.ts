import { Controller } from '@nestjs/common';
import {
  CancelOrderRequest,
  CreateOrderRequest,
  GetOrderRequest,
  ListOrdersResponse,
  Order,
  OrderServiceController,
  OrderServiceControllerMethods,
} from '@proto/orders';
import { OrdersService } from './orders.service';

@Controller()
@OrderServiceControllerMethods()
export class OrdersController implements OrderServiceController {
  constructor(private readonly ordersService: OrdersService) {}

  createOrder({ items }: CreateOrderRequest): Promise<Order> {
    return this.ordersService.create(items);
  }

  getOrder({ id }: GetOrderRequest): Order {
    return this.ordersService.findOne(id);
  }

  listOrders(): ListOrdersResponse {
    return { orders: this.ordersService.findAll() };
  }

  cancelOrder({ id }: CancelOrderRequest): Promise<Order> {
    return this.ordersService.cancel(id);
  }
}
