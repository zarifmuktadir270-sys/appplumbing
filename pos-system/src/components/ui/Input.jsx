import { twMerge } from 'tailwind-merge'

export function Input({ className, ...props }) {
  return (
    <input
      className={twMerge(
        'flex h-10 w-full rounded-lg border border-zinc-700 bg-secondary px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all',
        className
      )}
      {...props}
    />
  )
}
