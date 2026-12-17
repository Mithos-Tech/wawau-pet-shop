import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { catalogService } from '@/src/services/catalogService';
import { expireStaleOrders } from '@/src/services/localDb';
import { useToastStore } from '@/src/store/toastStore';

export interface CartStoredItem {
  variantId: string;
  qty: number;
}

interface CartState {
  items: CartStoredItem[];
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (variantId: string, qty?: number, options?: { openDrawer?: boolean }) => boolean;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, qty: number) => void;
  clearCart: () => void;
  revalidateAgainstStock: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,

      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),

      addItem: (variantId, qty = 1, options) => {
        const record = catalogService.getVariantRecord(variantId);
        const showToast = useToastStore.getState().showToast;

        if (!record || record.variant.stock <= 0) {
          showToast('Esta presentación está agotada por ahora.', 'warning');
          return false;
        }

        const safeAdd = Math.max(1, Math.min(20, Math.floor(qty)));
        const existing = get().items.find((i) => i.variantId === variantId);
        const currentQty = existing?.qty ?? 0;
        const maxAllowed = Math.min(record.variant.stock, 20);
        const nextQty = Math.min(currentQty + safeAdd, maxAllowed);

        if (currentQty >= maxAllowed) {
          showToast(
            `Ya tienes el máximo disponible (${maxAllowed}) de ${record.product.name}.`,
            'warning',
          );
          if (options?.openDrawer !== false) {
            set({ drawerOpen: true });
          }
          return false;
        }

        set((state) => {
          const exists = state.items.some((i) => i.variantId === variantId);
          const nextItems = exists
            ? state.items.map((i) => (i.variantId === variantId ? { ...i, qty: nextQty } : i))
            : [...state.items, { variantId, qty: nextQty }];
          return {
            items: nextItems,
            drawerOpen: options?.openDrawer !== false ? true : state.drawerOpen,
          };
        });

        showToast(
          `Agregado: ${record.product.name} (${record.variant.label})`,
          'success',
        );
        return true;
      },

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((item) => item.variantId !== variantId),
        })),

      updateQuantity: (variantId, qty) => {
        if (qty <= 0) {
          set((state) => ({
            items: state.items.filter((item) => item.variantId !== variantId),
          }));
          return;
        }

        const record = catalogService.getVariantRecord(variantId);
        if (!record || record.variant.stock <= 0) {
          set((state) => ({
            items: state.items.filter((item) => item.variantId !== variantId),
          }));
          useToastStore.getState().showToast('Producto agotado, retirado del carrito.', 'warning');
          return;
        }

        const maxAllowed = Math.min(record.variant.stock, 20);
        const clamped = Math.min(Math.floor(qty), maxAllowed);

        if (qty > maxAllowed) {
          useToastStore
            .getState()
            .showToast(`Stock disponible: ${maxAllowed} unidades.`, 'warning');
        }

        set((state) => ({
          items: state.items.map((item) =>
            item.variantId === variantId ? { ...item, qty: clamped } : item,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      revalidateAgainstStock: () => {
        expireStaleOrders();
        const currentItems = get().items;
        if (currentItems.length === 0) return;

        let changed = false;
        const validated: CartStoredItem[] = [];

        for (const item of currentItems) {
          const record = catalogService.getVariantRecord(item.variantId);
          if (!record || record.variant.stock <= 0) {
            changed = true;
            continue;
          }
          const maxAllowed = Math.min(record.variant.stock, 20);
          if (item.qty > maxAllowed) {
            changed = true;
            validated.push({ variantId: item.variantId, qty: maxAllowed });
          } else {
            validated.push(item);
          }
        }

        if (changed) {
          set({ items: validated });
          useToastStore
            .getState()
            .showToast('Actualizamos tu carrito según el stock disponible.', 'info');
        }
      },
    }),
    {
      name: 'luvox-pet-cart-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export function selectCartCount(state: CartState): number {
  return state.items.reduce((acc, item) => acc + item.qty, 0);
}
