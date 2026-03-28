import { LayoutDashboard, ShoppingCart, Package, History, Settings, LogOut } from 'lucide-react'
import { useStore } from '../store/useStore'
import { clsx } from 'clsx'

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pos', label: 'Point of Sale', icon: ShoppingCart },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'history', label: 'Transactions', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function Sidebar() {
  const { currentView, setCurrentView } = useStore()

  return (
    <aside className="sticky top-0 h-screen w-64 border-r border-zinc-800 bg-black/50 backdrop-blur-xl p-4 flex flex-col z-50 flex-shrink-0">
      <div className="mb-8 px-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center font-black text-black text-xl">
          P
        </div>
        <span className="text-xl font-black tracking-tighter text-white uppercase italic">
          BlazePOS
        </span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={clsx(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold cursor-pointer',
              currentView === item.id
                ? 'bg-accent text-black shadow-[0_0_20px_rgba(204,255,0,0.2)]'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
            )}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-zinc-800">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-500/10 transition-all font-semibold cursor-pointer">
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  )
}
