import React from 'react';

export default function Loader({ full = false }) {
  return (
    <div className={full ? 'flex items-center justify-center min-h-screen' : 'flex items-center justify-center py-10'}>
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
    </div>
  );
}
