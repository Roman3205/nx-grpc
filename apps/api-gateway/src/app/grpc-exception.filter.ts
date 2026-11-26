import { ArgumentsHost, Catch, HttpException, HttpStatus } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { status } from '@grpc/grpc-js';

// gRPC status code -> HTTP status code
const HTTP_BY_GRPC: Partial<Record<status, HttpStatus>> = {
  [status.INVALID_ARGUMENT]: HttpStatus.BAD_REQUEST,
  [status.NOT_FOUND]: HttpStatus.NOT_FOUND,
  [status.ALREADY_EXISTS]: HttpStatus.CONFLICT,
  [status.FAILED_PRECONDITION]: HttpStatus.CONFLICT,
  [status.UNAVAILABLE]: HttpStatus.SERVICE_UNAVAILABLE, // the microservice is not running
  [status.DEADLINE_EXCEEDED]: HttpStatus.GATEWAY_TIMEOUT,
};

interface GrpcError {
  code: status;
  details: string;
}

const isGrpcError = (e: unknown): e is GrpcError =>
  typeof e === 'object' && e !== null && typeof (e as GrpcError).code === 'number' && 'details' in e;

@Catch()
export class GrpcExceptionFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (!isGrpcError(exception)) {
      return super.catch(exception, host);
    }
    const httpStatus = HTTP_BY_GRPC[exception.code] ?? HttpStatus.INTERNAL_SERVER_ERROR;
    super.catch(
      new HttpException(
        { statusCode: httpStatus, message: exception.details, grpcCode: status[exception.code] },
        httpStatus,
      ),
      host,
    );
  }
}
