# NestJS gRPC sandbox

A small [Nx](https://nx.dev) monorepo for learning gRPC with NestJS: two gRPC microservices behind a REST API gateway. Data is kept in memory (`Map`) and is reset on restart.

| Project | Type | Description |
|---|---|---|
| `apps/api-gateway` | HTTP (REST) | Public API, calls the microservices over gRPC, maps gRPC errors to HTTP statuses |
| `apps/products` | gRPC server | Products CRUD and stock reservation |
| `apps/orders` | gRPC server + client | Orders, reserves / releases stock in `products` |
| `libs/proto` | Nx library | `.proto` contracts, generated TypeScript types, shared gRPC options |

## Requirements

- Node.js 20+
- npm

```sh
npm install
```

## Generate types from `.proto`

Contracts live in `libs/proto/proto/*.proto`. TypeScript types are generated with [ts-proto](https://github.com/stephenh/ts-proto) into `libs/proto/src/generated` and imported as `@proto/<name>` (e.g. `@proto/products`).

```sh
npx nx run proto:generate
```

You rarely need to run it by hand: `build` and `serve` of every app run `proto:generate` first. Re-run it (or restart `serve`) after changing a `.proto` file while `serve` is running.

## Run

All services at once:

```sh
npx nx run-many -t serve -p products orders api-gateway
```

Or each one in its own terminal:

```sh
npx nx serve products
npx nx serve orders
npx nx serve api-gateway
```

Default addresses can be changed with environment variables:

| Variable | Default |
|---|---|
| `PRODUCTS_GRPC_URL` | `localhost:50052` |
| `ORDERS_GRPC_URL` | `localhost:50053` |
| `PORT` (api-gateway) | `3000` |

## Build

```sh
npx nx run-many -t build      # output in dist/apps/*
npx nx run-many -t lint
```

## API examples

Products:

```sh
curl localhost:3000/api/products
curl "localhost:3000/api/products?page=1&limit=2"
curl localhost:3000/api/products/1
curl -X POST localhost:3000/api/products -H 'Content-Type: application/json' \
  -d '{"name":"Monitor","price":300,"stock":2}'
curl -X PATCH localhost:3000/api/products/1 -H 'Content-Type: application/json' \
  -d '{"price":1100}'
curl -X DELETE localhost:3000/api/products/3
```

Orders:

```sh
curl -X POST localhost:3000/api/orders -H 'Content-Type: application/json' \
  -d '{"items":[{"productId":1,"quantity":1},{"productId":2,"quantity":3}]}'
curl localhost:3000/api/orders
curl localhost:3000/api/orders/1
curl -X POST localhost:3000/api/orders/1/cancel
```

gRPC errors are returned as HTTP statuses:

| gRPC status | HTTP | Example |
|---|---|---|
| `INVALID_ARGUMENT` | 400 | empty product name |
| `NOT_FOUND` | 404 | `GET /api/products/999` |
| `FAILED_PRECONDITION` | 409 | not enough stock, order already cancelled |
| `UNAVAILABLE` | 503 | a microservice is not running |

## Useful Nx commands

```sh
npx nx graph                       # project graph in the browser
npx nx show project products       # available targets of a project
npx nx affected -t build           # build only what changed
npx nx reset                       # clear Nx cache and stop the daemon
```
