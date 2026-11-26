import { join } from 'path';
import type { GrpcOptions } from '@nestjs/microservices';
import { PRODUCTS_PACKAGE_NAME } from './generated/products';
import { ORDERS_PACKAGE_NAME } from './generated/orders';

const loader: GrpcOptions['options']['loader'] = {
  keepCase: false,
  enums: String,
  defaults: true,
  arrays: true,
};

export const PRODUCTS_GRPC_URL = process.env.PRODUCTS_GRPC_URL ?? 'localhost:50052';
export const ORDERS_GRPC_URL = process.env.ORDERS_GRPC_URL ?? 'localhost:50053';

export const productsGrpcOptions: GrpcOptions['options'] = {
  package: PRODUCTS_PACKAGE_NAME,
  protoPath: join(__dirname, 'proto/products.proto'),
  url: PRODUCTS_GRPC_URL,
  loader,
};

export const ordersGrpcOptions: GrpcOptions['options'] = {
  package: ORDERS_PACKAGE_NAME,
  protoPath: join(__dirname, 'proto/orders.proto'),
  url: ORDERS_GRPC_URL,
  loader,
};
