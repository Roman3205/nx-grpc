import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { ordersGrpcOptions } from '@proto/grpc';
import { signalReadyToNx } from '@proto/nx-ready';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.GRPC,
    options: ordersGrpcOptions,
  });

  await app.listen();
  await signalReadyToNx(ordersGrpcOptions.url);

  Logger.log(`🚀 Orders gRPC service is running on: ${ordersGrpcOptions.url}`);
}

bootstrap();
