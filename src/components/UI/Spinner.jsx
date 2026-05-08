import React from 'react';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';

export default function Spinner({ className, size = 'default' }) {
  const sizeClasses = {
    small: 'h-4 w-4',
    default: 'h-8 w-8',
    large: 'h-12 w-12'
  };

  return (
    <div className={clsx("flex justify-center items-center p-4", className)}>
      <Loader2 className={clsx("animate-spin text-primary dark:text-primary-dark", sizeClasses[size])} />
    </div>
  );
}
