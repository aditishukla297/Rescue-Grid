import React from 'react';

// Open-code button primitive in the shadcn/ui composition style; brand styling lives in CSS.
export function Button({ variant = 'default', size = 'default', className = '', type = 'button', ...props }) {
  const classes = ['ui-button', `ui-button--${variant}`, `ui-button--${size}`, className].filter(Boolean).join(' ');
  return <button data-slot="button" data-variant={variant} data-size={size} className={classes} type={type} {...props} />;
}
