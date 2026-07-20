import { api, APIError, ErrCode } from "encore.dev/api";
import { recordRequest } from "./metrics";

// ---- Types -----------------------------------------------------------------

export interface OrderItemInput {
  productId: string;
  quantity: number;
  price?: number;
}

export interface CreateOrderRequest {
  userId: string;
  items: OrderItemInput[];
}

export interface CreateOrderResponse {
  id: string;
  status: "ACCEPTED";
}

export interface HealthResponse {
  status: "ok";
}

function validateCreateOrder(body: CreateOrderRequest): void {
  if (!body || typeof body !== "object") {
    throw new APIError(ErrCode.InvalidArgument, "Body must be an object");
  }
  if (!body.userId || typeof body.userId !== "string") {
    throw new APIError(ErrCode.InvalidArgument, "userId is required");
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new APIError(ErrCode.InvalidArgument, "items must be a non-empty array");
  }
  for (const [idx, item] of body.items.entries()) {
    if (!item.productId || typeof item.productId !== "string") {
      throw new APIError(ErrCode.InvalidArgument, `items[${idx}].productId is required`);
    }
    if (typeof item.quantity !== "number" || !Number.isFinite(item.quantity) || item.quantity <= 0) {
      throw new APIError(ErrCode.InvalidArgument, `items[${idx}].quantity must be a positive number`);
    }
  }
}

function generateOrderId(): string {
  return `ord_${Math.random().toString(36).slice(2, 10)}`;
}

// ---- APIs ------------------------------------------------------------------

export const createOrder = api(
  { method: "POST", path: "/ecom/orders", expose: true },
  async (body: CreateOrderRequest): Promise<CreateOrderResponse> => {
    const startedAt = Date.now();
    let ok = false;
    try {
      validateCreateOrder(body);
      // In this phase we don't persist anywhere; we just pretend we accepted the order.
      const id = generateOrderId();
      ok = true;
      return { id, status: "ACCEPTED" };
    } finally {
      recordRequest("/ecom/orders", "POST", startedAt, ok);
    }
  },
);

export const health = api(
  { method: "GET", path: "/ecom/health", expose: true },
  async (): Promise<HealthResponse> => {
    const startedAt = Date.now();
    try {
      return { status: "ok" };
    } finally {
      recordRequest("/ecom/health", "GET", startedAt, true);
    }
  },
);


