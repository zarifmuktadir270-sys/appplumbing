import { twMerge } from 'tailwind-merge'

export function Card({ className, children, ...props }) {
  return (
    <div
      className={twMerge(
        'rounded-xl border border-zinc-800 bg-secondary/50 p-6 shadow-sm backdrop-blur-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
