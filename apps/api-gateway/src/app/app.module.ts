import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ordersGrpcOptions, productsGrpcOptions } from '@proto/grpc';
import { ORDERS_PACKAGE_NAME } from '@proto/orders';
import { PRODUCTS_PACKAGE_NAME } from '@proto/products';
import { GrpcExceptionFilter } from './grpc-exception.filter';
import { OrdersController } from './orders/orders.controller';
import { ProductsController } from './products/products.controller';

@Module({
  imports: [
    ClientsModule.register([
      { name: PRODUCTS_PACKAGE_NAME, transport: Transport.GRPC, options: productsGrpcOptions },
      { name: ORDERS_PACKAGE_NAME, transport: Transport.GRPC, options: ordersGrpcOptions },
    ]),
  ],
  controllers: [ProductsController, OrdersController],
  providers: [{ provide: APP_FILTER, useClass: GrpcExceptionFilter }],
})
export class AppModule {}
