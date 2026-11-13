'use client';

import { useEffect, useState } from 'react';
import { openStatus } from '@/lib/hours';

// "Open now, until 11pm", worked out in Nairobi time and refreshed every minute
export function OpenNow() {
  const [s, setS] = useState<{ open: boolean; text: string } | null>(null);
  useEffect(() => {
    const on = () => setS(openStatus());
    on();
    const t = setInterval(on, 60000);
    return () => clearInterval(t);
  }, []);
  if (!s) return <span className="open-now">&nbsp;</span>;
  return <span className="open-now" data-open={s.open ? '' : undefined}><i aria-hidden="true" />{s.text}</span>;
}
