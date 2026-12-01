import { Link } from 'react-router';

const VARIANT_CLASSES = {
  outline:
    'border border-accent text-accent hover:bg-accent-soft focus-visible:bg-accent-soft',
  solid:
    'border border-accent bg-accent text-bg font-medium hover:bg-accent/90',
  ghost:
    'border border-border text-heading hover:border-accent hover:text-accent hover:bg-accent-soft',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-3 text-sm',
  lg: 'px-6 py-3.5 text-sm',
};

export function Button({
  children,
  variant = 'outline',
  size = 'md',
  className = '',
  href,
  to,
  type = 'button',
  ...props
}) {
  const classes = `inline-flex items-center justify-center gap-2 rounded font-mono transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.outline} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
