import { Injectable } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import {
  CreateProductRequest,
  ListProductsResponse,
  Product,
  UpdateProductRequest,
} from '@proto/products';

@Injectable()
export class ProductsService {
  private readonly products = new Map<number, Product>();
  private nextId = 1;

  constructor() {
    this.create({ name: 'Laptop', price: 1200, stock: 5 });
    this.create({ name: 'Mouse', price: 25, stock: 50 });
    this.create({ name: 'Keyboard', price: 70, stock: 20 });
  }

  findAll(page = 1, limit = 10): ListProductsResponse {
    const all = [...this.products.values()];
    const start = (page - 1) * limit;
    return { products: all.slice(start, start + limit), total: all.length };
  }

  findOne(id: number): Product {
    const product = this.products.get(id);
    if (!product) {
      throw new RpcException({ code: status.NOT_FOUND, message: `Product ${id} not found` });
    }
    return product;
  }

  create(dto: CreateProductRequest): Product {
    this.validate(dto);
    const product: Product = { id: this.nextId++, ...dto };
    this.products.set(product.id, product);
    return product;
  }

  update({ id, ...changes }: UpdateProductRequest): Product {
    const product = this.findOne(id);

    const updated: Product = {
      ...product,
      name: changes.name ?? product.name,
      price: changes.price ?? product.price,
      stock: changes.stock ?? product.stock,
    };
    this.validate(updated);
    this.products.set(id, updated);
    return updated;
  }

  remove(id: number): void {
    this.findOne(id);
    this.products.delete(id);
  }

  reserve(productId: number, quantity: number): Product {
    this.validateQuantity(quantity);
    const product = this.findOne(productId);
    if (product.stock < quantity) {
      throw new RpcException({
        code: status.FAILED_PRECONDITION,
        message: `Not enough "${product.name}" in stock: requested ${quantity}, available ${product.stock}`,
      });
    }
    product.stock -= quantity;
    return product;
  }

  release(productId: number, quantity: number): Product {
    this.validateQuantity(quantity);
    const product = this.findOne(productId);
    product.stock += quantity;
    return product;
  }

  private validate({ name, price, stock }: CreateProductRequest): void {
    if (!name?.trim()) this.invalid('Name is required');
    if (price <= 0) this.invalid('Price must be greater than 0');
    if (stock < 0) this.invalid('Stock cannot be negative');
  }

  private validateQuantity(quantity: number): void {
    if (quantity <= 0) this.invalid('Quantity must be greater than 0');
  }

  private invalid(message: string): never {
    throw new RpcException({ code: status.INVALID_ARGUMENT, message });
  }
}
