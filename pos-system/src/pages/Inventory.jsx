import { useStore } from '../store/useStore'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Plus, Edit2, Trash2, Search, X, Barcode, Download, Upload } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { downloadCSV, parseCSV } from '../utils/csv'

export default function Inventory() {
  const { products, deleteProduct, addProduct, categories, importProducts } = useStore()
  const [searchQuery, setSearchQuery] = useState('')
  const fileInputRef = useRef(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsAddModalOpen(false)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [])
  const [newProduct, setNewProduct] = useState({ name: '', price: '', category: 'Coffee', stock: '', image: '📦', barcode: '' })

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.barcode && p.barcode.includes(searchQuery))
  )

  const handleExport = () => {
    downloadCSV(products, `inventory_${new Date().toISOString().split('T')[0]}.csv`)
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target.result
      const data = parseCSV(text)
      importProducts(data.map(p => ({
        ...p,
        price: parseFloat(p.price) || 0,
        stock: parseInt(p.stock) || 0
      })))
      alert('Products imported successfully!')
    }
    reader.readAsText(file)
  }

  const handleAddProduct = (e) => {
    e.preventDefault()
    addProduct({
      ...newProduct,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock),
    })
    setNewProduct({ name: '', price: '', category: 'Coffee', stock: '', image: '📦', barcode: '' })
    setIsAddModalOpen(false)
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">Inventory</h1>
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            className="hidden"
            accept=".csv"
          />
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="gap-2">
            <Upload size={18} />
            Import
          </Button>
          <Button variant="secondary" onClick={handleExport} className="gap-2">
            <Download size={18} />
            Export
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
            <Plus size={20} />
            Add Product
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden bg-black/40 border-zinc-800">
        <div className="p-4 border-b border-zinc-800 bg-black/20 flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <Input
              placeholder="Search by name, category or barcode..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Badge variant="zinc">{filteredProducts.length} Products Total</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Product</th>
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Barcode</th>
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Category</th>
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Price</th>
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Stock</th>
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-black text-zinc-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-zinc-800/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-xl">
                        {product.image}
                      </div>
                      <span className="font-bold text-white">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-zinc-400">
                    {product.barcode || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="zinc">{product.category}</Badge>
                  </td>
                  <td className="px-6 py-4 font-bold text-white">
                    ${product.price.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 font-bold text-white">
                    {product.stock}
                  </td>
                  <td className="px-6 py-4">
                    {product.stock === 0 ? (
                      <Badge variant="danger">Out of Stock</Badge>
                    ) : product.stock < 20 ? (
                      <Badge variant="zinc" className="text-orange-500 border-orange-500/20 bg-orange-500/10">Low Stock</Badge>
                    ) : (
                      <Badge variant="success">In Stock</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer">
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => deleteProduct(product.id)}
                        className="p-2 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredProducts.length === 0 && (
            <div className="py-20 text-center text-zinc-600 font-black uppercase tracking-[0.2em]">
              No products found
            </div>
          )}
        </div>
      </Card>

      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <Motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-zinc-900 border-2 border-zinc-800 rounded-3xl p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-white uppercase italic">Add <span className="text-accent">Product</span></h2>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 text-zinc-500 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">Product Name</label>
                  <Input
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="e.g. Flat White"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                    <Barcode size={14} />
                    Barcode
                  </label>
                  <Input
                    value={newProduct.barcode}
                    onChange={(e) => setNewProduct({ ...newProduct, barcode: e.target.value })}
                    placeholder="Scan or enter barcode"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">Price ($)</label>
                    <Input
                      required
                      type="number"
                      step="0.01"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      placeholder="4.50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">Initial Stock</label>
                    <Input
                      required
                      type="number"
                      value={newProduct.stock}
                      onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                      placeholder="50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">Category</label>
                  <select
                    className="w-full bg-zinc-800 border-2 border-zinc-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-accent appearance-none"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    {categories.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-4">
                  <Button type="submit" className="w-full py-4 text-lg">
                    Create Product
                  </Button>
                </div>
              </form>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
