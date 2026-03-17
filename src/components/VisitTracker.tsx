'use client';

import { useEffect } from 'react';

export default function VisitTracker({ prototypeId }: { prototypeId: string }) {
  useEffect(() => {
    // Record visit on mount
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prototypeId }),
    }).catch(console.error);
  }, [prototypeId]);

  return null;
}
