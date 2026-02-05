import { useStore } from '../store/useStore'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { RefreshCw, Percent, Database, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default function Settings() {
  const { taxRate, resetData, setTaxRate } = useStore()
  const [newTaxRate, setNewTaxRate] = useState(taxRate * 100)

  const handleSaveTax = () => {
    setTaxRate(parseFloat(newTaxRate) / 100)
    alert('Tax rate updated to ' + newTaxRate + '%')
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      resetData()
      alert('System reset successful.')
    }
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">Settings</h1>
        <p className="text-zinc-500 font-medium">Configure your POS system preferences</p>
      </div>

      <div className="grid gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6 text-accent">
            <Percent size={24} />
            <h2 className="text-xl font-black uppercase italic">Tax Configuration</h2>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-black text-zinc-500 uppercase tracking-widest">Global Sales Tax (%)</label>
              <div className="flex gap-4">
                <Input
                  type="number"
                  value={newTaxRate}
                  onChange={(e) => setNewTaxRate(e.target.value)}
                  className="max-w-[200px]"
                />
                <Button onClick={handleSaveTax}>Update Rate</Button>
              </div>
            </div>
            <p className="text-xs text-zinc-600">This tax rate will be applied to all new transactions.</p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4 mb-6 text-red-500">
            <Database size={24} />
            <h2 className="text-xl font-black uppercase italic">Data Management</h2>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-red-500/5 border border-red-500/20 rounded-2xl">
              <div>
                <h4 className="font-bold text-white mb-1">Factory Reset</h4>
                <p className="text-sm text-zinc-500">Clear all transactions and reset inventory to defaults.</p>
              </div>
              <Button variant="danger" onClick={handleReset} className="gap-2">
                <Trash2 size={18} />
                Reset System
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
              <div>
                <h4 className="font-bold text-white mb-1">Export Data</h4>
                <p className="text-sm text-zinc-500">Download your transaction history and product list as JSON.</p>
              </div>
              <Button variant="secondary" className="gap-2">
                <RefreshCw size={18} />
                Export JSON
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
