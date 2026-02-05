import { useState } from 'react'
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Banknote, CheckCircle2, X, Printer, Receipt } from 'lucide-react'
import { useStore } from '../store/useStore'
import { useBarcodeScanner } from '../hooks/useBarcodeScanner'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { clsx } from 'clsx'

export default function POS() {
  const { products, categories, cart, addToCart, addToCartByBarcode, removeFromCart, updateCartQuantity, checkout, taxRate } = useStore()

  useBarcodeScanner((barcode) => {
    const success = addToCartByBarcode(barcode)
    if (success) {
      // Maybe add a visual feedback or sound
    }
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [lastTransaction, setLastTransaction] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState(null)

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const tax = subtotal * taxRate
  const total = subtotal + tax

  const handleCheckout = (method) => {
    setPaymentMethod(method)
    setIsCheckoutOpen(true)
  }

  const confirmCheckout = () => {
    const trxData = checkout(paymentMethod)
    setLastTransaction(trxData)
    setIsCheckoutOpen(false)
    setShowReceipt(true)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="relative flex h-[calc(100vh-6rem)] gap-6 overflow-hidden print:bg-white print:h-auto print:block">
      <div className="flex-1 flex flex-col gap-6 overflow-hidden print:hidden">
        {/* Search & Filter Header */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <Input
              placeholder="Search products..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar max-w-[60%]">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={clsx(
                  'px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all cursor-pointer',
                  selectedCategory === category
                    ? 'bg-accent text-black'
                    : 'bg-secondary text-zinc-400 hover:text-white border border-zinc-800'
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-6">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map(product => (
                <Motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card
                    className="p-4 flex flex-col items-center text-center gap-3 cursor-pointer hover:border-accent group transition-all"
                    onClick={() => addToCart(product)}
                  >
                    <div className="text-4xl bg-black/40 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      {product.image}
                    </div>
                    <div>
                      <h3 className="font-bold text-white leading-tight">{product.name}</h3>
                      <p className="text-sm text-zinc-500">{product.category}</p>
                    </div>
                    <div className="mt-auto flex w-full items-center justify-between">
                      <span className="text-accent font-black">${product.price.toFixed(2)}</span>
                      <Badge variant={product.stock > 10 ? 'success' : 'danger'}>
                        {product.stock} left
                      </Badge>
                    </div>
                  </Card>
                </Motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Cart Sidebar */}
      <div className="w-96 flex-shrink-0 flex flex-col overflow-hidden print:hidden">
        <Card className="flex-1 flex flex-col p-0 overflow-hidden bg-black/40 border-zinc-800">
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-black/20">
            <div className="flex items-center gap-2 font-bold text-white uppercase tracking-wider">
              <ShoppingCart size={20} className="text-accent" />
              Current Order
            </div>
            <Badge variant="zinc">{cart.length} items</Badge>
          </div>

          <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {cart.map(item => (
                <Motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-3 mb-4 last:mb-0 group"
                >
                  <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center text-xl">
                    {item.image}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white truncate text-sm">{item.name}</h4>
                    <p className="text-xs text-zinc-500">${item.price.toFixed(2)} / unit</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="p-1 rounded-md bg-zinc-800 text-white hover:bg-zinc-700 transition-colors cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-black text-white w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      className="p-1 rounded-md bg-zinc-800 text-white hover:bg-zinc-700 transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </Motion.div>
              ))}
            </AnimatePresence>
            {cart.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-zinc-600 gap-3 py-10">
                <ShoppingCart size={48} strokeWidth={1} />
                <p className="font-semibold uppercase tracking-widest text-xs">Your cart is empty</p>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-zinc-800 bg-black/20 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Tax ({(taxRate * 100).toFixed(0)}%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-2xl font-black text-white pt-2 border-t border-zinc-800/50">
                <span>Total</span>
                <span className="text-accent">${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="secondary"
                className="gap-2"
                disabled={cart.length === 0}
                onClick={() => handleCheckout('Cash')}
              >
                <Banknote size={18} />
                Cash
              </Button>
              <Button
                className="gap-2"
                disabled={cart.length === 0}
                onClick={() => handleCheckout('Card')}
              >
                <CreditCard size={18} />
                Card
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Checkout Confirmation Modal */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 print:hidden">
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setIsCheckoutOpen(false)}
            />
            <Motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md"
            >
              <Card className="bg-zinc-900 border-zinc-800 p-8 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black text-white uppercase italic">Confirm Order</h2>
                  <button onClick={() => setIsCheckoutOpen(false)} className="text-zinc-500 hover:text-white cursor-pointer">
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center p-4 bg-black/40 rounded-xl border border-zinc-800">
                    <span className="text-zinc-400 font-bold uppercase text-xs tracking-widest">Payment Method</span>
                    <Badge variant="primary">{paymentMethod}</Badge>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-black/40 rounded-xl border border-zinc-800">
                    <span className="text-zinc-400 font-bold uppercase text-xs tracking-widest">Total Amount</span>
                    <span className="text-2xl font-black text-accent">${total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button variant="secondary" onClick={() => setIsCheckoutOpen(false)}>Cancel</Button>
                  <Button onClick={confirmCheckout}>Confirm & Pay</Button>
                </div>
              </Card>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Receipt Modal */}
      <AnimatePresence>
        {showReceipt && lastTransaction && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 overflow-y-auto">
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl print:hidden"
              onClick={() => setShowReceipt(false)}
            />
            <Motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md print:max-w-none print:w-full print:m-0"
            >
              <div className="bg-white text-black p-8 rounded-3xl shadow-2xl font-mono print:shadow-none print:rounded-none">
                <div className="text-center space-y-2 mb-8 border-b-2 border-dashed border-zinc-200 pb-8">
                  <h2 className="text-3xl font-black italic tracking-tighter uppercase">Blaze<span className="text-accent bg-black px-1">POS</span></h2>
                  <p className="text-sm font-bold opacity-60">123 Modern Street, Tech City</p>
                  <p className="text-sm font-bold opacity-60">Tel: (555) 000-1234</p>
                </div>

                <div className="space-y-4 mb-8 text-sm">
                  <div className="flex justify-between">
                    <span className="opacity-60">Receipt:</span>
                    <span className="font-bold">{lastTransaction.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">Date:</span>
                    <span className="font-bold">{new Date(lastTransaction.date).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">Payment:</span>
                    <span className="font-bold">{lastTransaction.paymentMethod}</span>
                  </div>
                </div>

                <div className="space-y-3 mb-8 border-b-2 border-dashed border-zinc-200 pb-8">
                  {lastTransaction.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start text-sm">
                      <div className="flex-1">
                        <div className="font-bold">{item.name}</div>
                        <div className="text-xs opacity-60">{item.quantity} x ${item.price.toFixed(2)}</div>
                      </div>
                      <div className="font-bold">${(item.quantity * item.price).toFixed(2)}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 mb-8 text-sm">
                  <div className="flex justify-between">
                    <span className="opacity-60">Subtotal:</span>
                    <span className="font-bold">${lastTransaction.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-60">Tax:</span>
                    <span className="font-bold">${lastTransaction.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl border-t-2 border-black pt-2">
                    <span className="font-black uppercase italic">Total:</span>
                    <span className="font-black">${lastTransaction.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="text-center space-y-4 print:hidden">
                  <div className="flex items-center gap-2 text-green-600 justify-center font-bold mb-4">
                    <CheckCircle2 size={20} />
                    TRANSACTION COMPLETE
                  </div>
                  <div className="flex gap-3">
                    <Button className="flex-1 gap-2" onClick={handlePrint}>
                      <Printer size={18} />
                      Print
                    </Button>
                    <Button variant="secondary" className="flex-1" onClick={() => setShowReceipt(false)}>
                      Close
                    </Button>
                  </div>
                </div>

                <div className="hidden print:block text-center mt-8 pt-8 border-t-2 border-dashed border-zinc-200">
                  <p className="font-bold uppercase italic">Thank you for your business!</p>
                  <p className="text-xs opacity-60 mt-2">Visit us at www.blazepos.com</p>
                </div>
              </div>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
