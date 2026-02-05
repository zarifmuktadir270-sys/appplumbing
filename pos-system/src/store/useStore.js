import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const initialProducts = [
  { id: 1, name: 'Espresso', price: 3.50, category: 'Coffee', stock: 100, image: '☕', barcode: '1001' },
  { id: 2, name: 'Latte', price: 4.50, category: 'Coffee', stock: 80, image: '🥛', barcode: '1002' },
  { id: 3, name: 'Cappuccino', price: 4.50, category: 'Coffee', stock: 75, image: '☁️', barcode: '1003' },
  { id: 4, name: 'Croissant', price: 3.00, category: 'Bakery', stock: 20, image: '🥐', barcode: '2001' },
  { id: 5, name: 'Muffin', price: 3.50, category: 'Bakery', stock: 15, image: '🧁', barcode: '2002' },
  { id: 6, name: 'Orange Juice', price: 4.00, category: 'Drinks', stock: 50, image: '🍊', barcode: '3001' },
  { id: 7, name: 'Green Tea', price: 3.00, category: 'Drinks', stock: 60, image: '🍵', barcode: '3002' },
  { id: 8, name: 'Cheesecake', price: 6.00, category: 'Bakery', stock: 10, image: '🍰', barcode: '2003' },
]

export const useStore = create(
  persist(
    (set, get) => ({
      products: initialProducts,
      categories: ['All', 'Coffee', 'Bakery', 'Drinks'],
      cart: [],
      transactions: [],
      currentView: 'dashboard',
      taxRate: 0.08, // 8% default tax

      setCurrentView: (view) => set({ currentView: view }),

      addToCart: (product) => set((state) => {
        const existingItem = state.cart.find(item => item.id === product.id)
        if (existingItem) {
          return {
            cart: state.cart.map(item =>
              item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            )
          }
        }
        return { cart: [...state.cart, { ...product, quantity: 1 }] }
      }),

      addToCartByBarcode: (barcode) => {
        const product = get().products.find(p => p.barcode === barcode)
        if (product) {
          get().addToCart(product)
          return true
        }
        return false
      },

      removeFromCart: (productId) => set((state) => ({
        cart: state.cart.filter(item => item.id !== productId)
      })),

      updateCartQuantity: (productId, quantity) => set((state) => ({
        cart: state.cart.map(item =>
          item.id === productId ? { ...item, quantity: Math.max(0, quantity) } : item
        ).filter(item => item.quantity > 0)
      })),

      clearCart: () => set({ cart: [] }),

      checkout: (paymentMethod) => {
        let newTransaction = null
        set((state) => {
          const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
          const tax = subtotal * state.taxRate
          const total = subtotal + tax

          newTransaction = {
            id: `TRX-${Date.now()}`,
            date: new Date().toISOString(),
            items: [...state.cart],
            subtotal,
            tax,
            total,
            paymentMethod
          }

          // Update stock
          const updatedProducts = state.products.map(product => {
            const cartItem = state.cart.find(item => item.id === product.id)
            if (cartItem) {
              return { ...product, stock: Math.max(0, product.stock - cartItem.quantity) }
            }
            return product
          })

          return {
            transactions: [newTransaction, ...state.transactions],
            products: updatedProducts,
            cart: []
          }
        })
        return newTransaction
      },

      addProduct: (product) => set((state) => ({
        products: [...state.products, { ...product, id: Date.now() }]
      })),

      updateProduct: (updatedProduct) => set((state) => ({
        products: state.products.map(p => p.id === updatedProduct.id ? updatedProduct : p)
      })),

      deleteProduct: (productId) => set((state) => ({
        products: state.products.filter(p => p.id !== productId)
      })),

      setTaxRate: (rate) => set({ taxRate: rate }),

      importProducts: (newProducts) => set((state) => ({
        products: [...state.products, ...newProducts.map(p => ({ ...p, id: p.id || Date.now() + Math.random() }))]
      })),

      resetData: () => set({
        products: initialProducts,
        transactions: [],
        cart: []
      })
    }),
    {
      name: 'blaze-pos-storage',
      partialize: (state) => ({
        products: state.products,
        transactions: state.transactions,
        taxRate: state.taxRate
      }),
    }
  )
)
