import { useStore } from '../store/useStore'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { TrendingUp, Users, Package, ShoppingBag, ArrowUpRight, ArrowDownRight, CreditCard, Banknote, Download } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, subDays, isToday } from 'date-fns'
import { clsx } from 'clsx'
import { downloadCSV } from '../utils/csv'

export default function Dashboard() {
  const { transactions, products } = useStore()

  const todaySales = transactions
    .filter(t => isToday(new Date(t.date)))
    .reduce((sum, t) => sum + t.total, 0)

  const lowStockCount = products.filter(p => p.stock < 20).length
  const totalItemsSold = transactions.reduce((sum, t) => sum + t.items.reduce((iSum, i) => iSum + i.quantity, 0), 0)

  // Generate chart data from recent transactions
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i)
    const dateStr = format(date, 'MMM dd')
    const dayTotal = transactions
      .filter(t => format(new Date(t.date), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'))
      .reduce((sum, t) => sum + t.total, 0)
    return { name: dateStr, sales: dayTotal }
  })

  const stats = [
    { label: "Today's Sales", value: `$${todaySales.toFixed(2)}`, icon: TrendingUp, trend: "+12.5%", isUp: true },
    { label: "Transactions", value: transactions.length, icon: ShoppingBag, trend: "+3", isUp: true },
    { label: "Items Sold", value: totalItemsSold, icon: Users, trend: "+45", isUp: true },
    { label: "Low Stock Items", value: lowStockCount, icon: Package, trend: "-2", isUp: false },
  ]

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter">Overview</h1>
        <div className="flex items-center gap-4">
          <Button
            variant="secondary"
            size="sm"
            className="gap-2"
            onClick={() => downloadCSV(chartData, `analytics_${new Date().toISOString().split('T')[0]}.csv`)}
          >
            <Download size={16} />
            Export Data
          </Button>
          <Badge variant="zinc">Last updated: {format(new Date(), 'HH:mm:ss')}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="relative overflow-hidden group">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-1">{stat.label}</p>
                <h3 className="text-3xl font-black text-white">{stat.value}</h3>
              </div>
              <div className="p-3 bg-accent/10 rounded-xl text-accent group-hover:bg-accent group-hover:text-black transition-all">
                <stat.icon size={24} />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className={clsx(
                "flex items-center text-sm font-bold",
                stat.isUp ? "text-green-500" : "text-red-500"
              )}>
                {stat.isUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                {stat.trend}
              </span>
              <span className="text-zinc-600 text-xs font-bold uppercase">vs last period</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-0 overflow-hidden">
          <div className="p-6 border-b border-zinc-800">
            <h3 className="font-black text-white uppercase italic">Sales Performance</h3>
          </div>
          <div className="h-80 w-full p-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ccff00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ccff00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px' }}
                  itemStyle={{ color: '#ccff00', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#ccff00" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b border-zinc-800">
            <h3 className="font-black text-white uppercase italic">Recent Transactions</h3>
          </div>
          <div className="p-4 space-y-4 max-h-80 overflow-y-auto custom-scrollbar">
            {transactions.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-zinc-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-xs font-bold text-zinc-400">
                    {t.paymentMethod === 'Card' ? <CreditCard size={18} /> : <Banknote size={18} />}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">Order #{t.id.toString().slice(-4)}</p>
                    <p className="text-xs text-zinc-500">{format(new Date(t.date), 'HH:mm')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-accent">${t.total.toFixed(2)}</p>
                  <p className="text-[10px] text-zinc-600 uppercase font-bold">{t.items.length} items</p>
                </div>
              </div>
            ))}
            {transactions.length === 0 && (
              <div className="py-10 text-center text-zinc-600 text-xs font-bold uppercase tracking-widest">
                No transactions yet
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
