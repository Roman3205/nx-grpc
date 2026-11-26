import { Controller } from '@nestjs/common';
import {
  CreateProductRequest,
  DeleteProductRequest,
  DeleteProductResponse,
  GetProductRequest,
  ListProductsRequest,
  ListProductsResponse,
  Product,
  ProductServiceController,
  ProductServiceControllerMethods,
  StockRequest,
  UpdateProductRequest,
} from '@proto/products';
import { ProductsService } from './products.service';

@Controller()
@ProductServiceControllerMethods()
export class ProductsController implements ProductServiceController {
  constructor(private readonly productsService: ProductsService) {}

  getProduct({ id }: GetProductRequest): Product {
    return this.productsService.findOne(id);
  }

  listProducts({ page, limit }: ListProductsRequest): ListProductsResponse {
    return this.productsService.findAll(page || 1, limit || 10);
  }

  createProduct(request: CreateProductRequest): Product {
    return this.productsService.create(request);
  }

  updateProduct(request: UpdateProductRequest): Product {
    return this.productsService.update(request);
  }

  deleteProduct({ id }: DeleteProductRequest): DeleteProductResponse {
    this.productsService.remove(id);
    return { success: true };
  }

  reserveStock({ productId, quantity }: StockRequest): Product {
    return this.productsService.reserve(productId, quantity);
  }

  releaseStock({ productId, quantity }: StockRequest): Product {
    return this.productsService.release(productId, quantity);
  }
}
