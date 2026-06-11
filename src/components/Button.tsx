import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

type ButtonVariant = 'primary' | 'danger' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'border-imperial-200/80 bg-gradient-to-b from-imperial-200 to-imperial-500 text-lacquer-950 shadow-command active:scale-[0.985]',
  danger:
    'border-tiger-300/78 bg-gradient-to-b from-tiger-500 to-tiger-700 text-white shadow-danger active:scale-[0.985]',
  ghost:
    'border-imperial-500/38 bg-black/24 text-imperial-200 shadow-soft-panel active:scale-[0.985]'
};

export function Button({ children, variant = 'primary', className = '', ...props }: PropsWithChildren<ButtonProps>) {
  return (
    <button
      className={`min-h-14 rounded-lg border px-4 py-3 text-sm font-black tracking-normal outline-none transition focus-visible:ring-2 focus-visible:ring-imperial-200 focus-visible:ring-offset-2 focus-visible:ring-offset-lacquer-950 disabled:cursor-not-allowed disabled:opacity-45 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
