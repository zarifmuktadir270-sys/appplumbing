import { useStore } from '../store/useStore'
import { Card } from '../components/ui/Card'
import { Receipt, Search, Calendar, ChevronRight, Download } from 'lucide-react'
import { useState } from 'react'
import { downloadCSV } from '../utils/csv'
import { Button } from '../components/ui/Button'

export default function Transactions() {
  const { transactions } = useStore()
  const [searchTerm, setSearchTerm] = useState('')

  const filteredTransactions = transactions.filter(t =>
    t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">Transaction <span className="text-accent">History</span></h1>
          <p className="text-zinc-500 font-medium">Review and manage past sales records</p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            className="gap-2"
            onClick={() => downloadCSV(transactions, `transactions_${new Date().toISOString().split('T')[0]}.csv`)}
          >
            <Download size={18} />
            Export CSV
          </Button>
          <div className="relative w-full md:w-96 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-accent transition-colors" />
            <input
              type="text"
              placeholder="Search by Transaction ID or Method..."
              className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl py-3 pl-12 pr-4 text-white focus:outline-none focus:border-accent transition-all font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-zinc-500 italic">ID</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-zinc-500 italic">Date & Time</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-zinc-500 italic">Items</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-zinc-500 italic">Method</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-zinc-500 italic text-right">Total</th>
                <th className="px-6 py-4 text-xs font-black uppercase tracking-wider text-zinc-500 italic text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-zinc-500 font-medium">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="group hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
                          <Receipt className="w-5 h-5" />
                        </div>
                        <span className="font-bold text-zinc-200">{tx.id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-zinc-400 font-medium text-sm">
                        <Calendar className="w-4 h-4" />
                        {formatDate(tx.date)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-zinc-300 font-medium">
                        {tx.items.reduce((sum, i) => sum + i.quantity, 0)} items
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                        tx.paymentMethod === 'Cash' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'
                      }`}>
                        {tx.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-white font-black italic tracking-tight">
                        ${tx.total.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        className="text-zinc-500 hover:text-accent transition-colors p-2 rounded-xl hover:bg-accent/10"
                        onClick={() => window.print()}
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
