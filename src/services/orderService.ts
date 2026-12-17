import { z } from 'zod';
import { DISTRICTS, STORE_SETTINGS } from '@/src/data/districts';
import { PRODUCTS, PRODUCT_VARIANTS } from '@/src/data/products';
import { getAppMode } from '@/src/lib/mode';
import { getLocalDb, saveLocalDb } from '@/src/services/localDb';
import type { Order, OrderItem, PaymentMethod } from '@/src/types/domain';

export type OrderErrorCode =
  | 'insufficient_stock'
  | 'variant_unavailable'
  | 'district_not_served'
  | 'invalid_qty'
  | 'invalid_items';

export class OrderServiceError extends Error {
  readonly code: OrderErrorCode;
  readonly productName?: string;
  readonly variantLabel?: string;
  readonly availableStock?: number;

  constructor(
    code: OrderErrorCode,
    message: string,
    meta?: {
      productName?: string;
      variantLabel?: string;
      availableStock?: number;
    },
  ) {
    super(message);
    this.name = 'OrderServiceError';
    this.code = code;
    this.productName = meta?.productName;
    this.variantLabel = meta?.variantLabel;
    this.availableStock = meta?.availableStock;
  }
}

export const checkoutCustomerSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Ingresa tu nombre completo (mínimo 2 caracteres).')
    .max(100, 'El nombre no puede superar los 100 caracteres.'),
  customerPhone: z
    .string()
    .trim()
    .regex(/^9\d{8}$/, 'Ingresa un celular peruano de 9 dígitos que empiece en 9.')
    .transform((digits) => `+51${digits}`),
  customerEmail: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || z.string().email().safeParse(val).success,
      'Ingresa un correo válido o déjalo vacío.',
    )
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  district: z.string().trim().min(1, 'Selecciona tu distrito de entrega.'),
  address: z
    .string()
    .trim()
    .min(5, 'Ingresa una dirección detallada (mínimo 5 caracteres).')
    .max(200, 'La dirección no puede superar los 200 caracteres.'),
  notes: z
    .string()
    .trim()
    .max(500, 'Las referencias no pueden superar los 500 caracteres.')
    .optional()
    .transform((val) => val ?? ''),
  paymentMethod: z.enum(['yape', 'plin'], {
    error: 'Elige Yape o Plin para continuar.',
  }),
});

export type CheckoutCustomerFormValues = z.input<typeof checkoutCustomerSchema>;

export interface CreateOrderInput {
  ownerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  district: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  items: { variantId: string; qty: number }[];
}

export interface OrderService {
  createOrder(input: CreateOrderInput): Order;
  getOrderByCode(code: string): Order | undefined;
  submitPaymentProof(code: string, proofName: string): Order;
  listOrders(): Order[];
  listOrdersByOwner(ownerId: string): Order[];
}

const localOrderService: OrderService = {
  createOrder(input) {
    if (!Array.isArray(input.items) || input.items.length === 0) {
      throw new OrderServiceError('invalid_items', 'Tu carrito está vacío.');
    }

    const parsedCustomer = checkoutCustomerSchema.safeParse({
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      district: input.district,
      address: input.address,
      notes: input.notes,
      paymentMethod: input.paymentMethod,
    });

    if (!parsedCustomer.success) {
      const firstIssue = parsedCustomer.error.issues[0];
      throw new OrderServiceError(
        'invalid_items',
        firstIssue?.message ?? 'Revisa los datos del formulario.',
      );
    }

    const district = DISTRICTS.find(
      (d) => d.name === parsedCustomer.data.district && d.isActive,
    );
    if (!district) {
      throw new OrderServiceError(
        'district_not_served',
        'El distrito elegido no tiene cobertura activa.',
      );
    }

    // Consolidar una sola línea por variante sumando cantidades
    const mergedByVariant = new Map<string, number>();
    for (const rawItem of input.items) {
      if (!rawItem || typeof rawItem.variantId !== 'string' || !rawItem.variantId.trim()) {
        throw new OrderServiceError('invalid_items', 'Uno de los artículos no es válido.');
      }
      if (!Number.isInteger(rawItem.qty) || rawItem.qty < 1) {
        throw new OrderServiceError(
          'invalid_qty',
          'La cantidad debe ser un número entero entre 1 y 20.',
        );
      }
      const prev = mergedByVariant.get(rawItem.variantId) ?? 0;
      const next = prev + rawItem.qty;
      if (next > 20) {
        throw new OrderServiceError(
          'invalid_qty',
          'Máximo 20 unidades por presentación en un mismo pedido.',
        );
      }
      mergedByVariant.set(rawItem.variantId, next);
    }

    const db = getLocalDb();
    const updatedStocks = { ...db.variantStocks };
    const orderItems: OrderItem[] = [];
    let subtotalCents = 0;

    for (const [variantId, qty] of mergedByVariant.entries()) {
      const variant = PRODUCT_VARIANTS.find((v) => v.id === variantId && v.isActive);
      const product = variant
        ? PRODUCTS.find((p) => p.id === variant.productId && p.isActive)
        : undefined;

      if (!variant || !product) {
        throw new OrderServiceError(
          'variant_unavailable',
          'Una de las presentaciones seleccionadas ya no está disponible.',
        );
      }

      const liveStock = updatedStocks[variant.id] ?? variant.stock;
      if (liveStock <= 0) {
        throw new OrderServiceError(
          'variant_unavailable',
          `${product.name} (${variant.label}) está agotado.`,
          {
            productName: product.name,
            variantLabel: variant.label,
            availableStock: 0,
          },
        );
      }

      if (qty > liveStock) {
        throw new OrderServiceError(
          'insufficient_stock',
          `Quedan solo ${liveStock} unidades de ${product.name} (${variant.label}).`,
          {
            productName: product.name,
            variantLabel: variant.label,
            availableStock: liveStock,
          },
        );
      }

      updatedStocks[variant.id] = liveStock - qty;
      subtotalCents += variant.priceCents * qty;
      orderItems.push({
        variantId: variant.id,
        productName: product.name,
        variantLabel: variant.label,
        unitPriceCents: variant.priceCents,
        qty,
      });
    }

    const shippingCents =
      subtotalCents >= STORE_SETTINGS.freeShippingThresholdCents ? 0 : district.feeCents;
    const totalCents = subtotalCents + shippingCents;

    const nowMs = Date.now();
    const createdAt = new Date(nowMs).toISOString();
    const expiresAt = new Date(
      nowMs + STORE_SETTINGS.orderHoldHours * 60 * 60 * 1000,
    ).toISOString();

    const code = `LP-${db.nextOrderSeq}`;
    const order: Order = {
      id: `ord-${nowMs}-${db.nextOrderSeq}`,
      code,
      ownerId: input.ownerId,
      customerName: parsedCustomer.data.customerName,
      customerPhone: parsedCustomer.data.customerPhone,
      customerEmail: parsedCustomer.data.customerEmail,
      district: district.name,
      address: parsedCustomer.data.address,
      notes: parsedCustomer.data.notes,
      subtotalCents,
      shippingCents,
      totalCents,
      status: 'pending_payment',
      paymentMethod: parsedCustomer.data.paymentMethod,
      expiresAt,
      createdAt,
      items: orderItems,
    };

    saveLocalDb({
      ...db,
      variantStocks: updatedStocks,
      orders: [order, ...db.orders],
      nextOrderSeq: db.nextOrderSeq + 1,
    });

    return order;
  },

  getOrderByCode(code) {
    const db = getLocalDb();
    return db.orders.find((o) => o.code.toUpperCase() === code.trim().toUpperCase());
  },

  submitPaymentProof(code, proofName) {
    const db = getLocalDb();
    const index = db.orders.findIndex((o) => o.code.toUpperCase() === code.trim().toUpperCase());
    if (index === -1) {
      throw new OrderServiceError('invalid_items', 'No encontramos ese pedido.');
    }
    const existing = db.orders[index];
    if (existing.status === 'cancelled') {
      throw new OrderServiceError(
        'invalid_items',
        'Este pedido expiró por falta de pago y fue cancelado.',
      );
    }

    const updatedOrder: Order = {
      ...existing,
      paymentProofName: proofName,
      status: 'payment_review',
    };

    const nextOrders = [...db.orders];
    nextOrders[index] = updatedOrder;
    saveLocalDb({
      ...db,
      orders: nextOrders,
    });

    return updatedOrder;
  },

  listOrders() {
    return getLocalDb().orders;
  },

  listOrdersByOwner(ownerId) {
    return getLocalDb().orders.filter((o) => o.ownerId === ownerId);
  },
};

export const orderService: OrderService =
  getAppMode() === 'system' ? localOrderService : localOrderService;
