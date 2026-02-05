import { twMerge } from 'tailwind-merge'

export function Badge({ className, variant = 'primary', ...props }) {
  const variants = {
    primary: 'bg-accent/10 text-accent border-accent/20',
    success: 'bg-green-500/10 text-green-500 border-green-500/20',
    danger: 'bg-red-500/10 text-red-500 border-red-500/20',
    zinc: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'
  }

  return (
    <span
      className={twMerge(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  )
}
