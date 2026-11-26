import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc, RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { firstValueFrom } from 'rxjs';
import { CreateOrderRequest_Item, Order, OrderItem, OrderStatus } from '@proto/orders';
import {
  PRODUCT_SERVICE_NAME,
  PRODUCTS_PACKAGE_NAME,
  ProductServiceClient,
} from '@proto/products';

@Injectable()
export class OrdersService implements OnModuleInit {
  private readonly orders = new Map<number, Order>();
  private nextId = 1;
  private productService: ProductServiceClient;

  constructor(@Inject(PRODUCTS_PACKAGE_NAME) private readonly client: ClientGrpc) {}

  onModuleInit() {
    this.productService = this.client.getService<ProductServiceClient>(PRODUCT_SERVICE_NAME);
  }

  findAll(): Order[] {
    return [...this.orders.values()];
  }

  findOne(id: number): Order {
    const order = this.orders.get(id);
    if (!order) {
      throw new RpcException({ code: status.NOT_FOUND, message: `Order ${id} not found` });
    }
    return order;
  }

  async create(items: CreateOrderRequest_Item[]): Promise<Order> {
    if (!items.length) {
      throw new RpcException({ code: status.INVALID_ARGUMENT, message: 'Order must contain at least one item' });
    }

    const reserved: OrderItem[] = [];
    try {
      for (const { productId, quantity } of items) {
        const product = await firstValueFrom(this.productService.reserveStock({ productId, quantity }));
        reserved.push({ productId, quantity, price: product.price });
      }
    } catch (error) {
      await this.releaseStock(reserved);
      throw toRpcException(error);
    }

    const order: Order = {
      id: this.nextId++,
      items: reserved,
      total: reserved.reduce((sum, item) => sum + item.price * item.quantity, 0),
      status: OrderStatus.CREATED,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(order.id, order);
    return order;
  }

  async cancel(id: number): Promise<Order> {
    const order = this.findOne(id);
    if (order.status === OrderStatus.CANCELLED) {
      throw new RpcException({ code: status.FAILED_PRECONDITION, message: `Order ${id} is already cancelled` });
    }
    await this.releaseStock(order.items);
    order.status = OrderStatus.CANCELLED;
    return order;
  }

  private async releaseStock(items: OrderItem[]): Promise<void> {
    for (const { productId, quantity } of items) {
      await firstValueFrom(this.productService.releaseStock({ productId, quantity }));
    }
  }
}

function toRpcException(error: { code?: number; details?: string }): RpcException {
  return new RpcException({
    code: error.code ?? status.INTERNAL,
    message: error.details ?? 'Internal error',
  });
}
