import type { ButtonHTMLAttributes } from 'react';
import './Button.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger';
  size?: 'sm' | 'md';
  block?: boolean;
  isLoading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  isLoading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      {...props}
      type={props.type ?? 'button'}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      aria-busy={isLoading || undefined}
      className={[
        'button',
        `button--${variant}`,
        `button--${size}`,
        block ? 'button--block' : '',
        isLoading ? 'is-loading' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="button__label">{children}</span>
      {isLoading && <span className="button__spinner" aria-hidden="true" />}
    </button>
  );
}
