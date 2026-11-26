import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { productsGrpcOptions } from '@proto/grpc';
import { signalReadyToNx } from '@proto/nx-ready';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.GRPC,
    options: productsGrpcOptions,
  });

  await app.listen();
  await signalReadyToNx(productsGrpcOptions.url);

  Logger.log(`🚀 Products gRPC service is running on: ${productsGrpcOptions.url}`);
}

bootstrap();
