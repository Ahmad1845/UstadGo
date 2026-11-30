import React, { useEffect, useState } from 'react';

export default function SplashScreen({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<'show' | 'fade' | 'done'>('show');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('fade'), 3000);
    const t2 = setTimeout(() => setPhase('done'), 3500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <>
      {children}
      {phase !== 'done' && (
        <div
          onClick={() => setPhase('done')}
          className={`fixed inset-0 z-[9999] flex items-center justify-center bg-white transition-opacity duration-500 cursor-pointer ${
            phase === 'fade' ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <img src="/ustadgo-splash-animated.svg" alt="UstadGo" className="w-56" />
        </div>
      )}
    </>
  );
}
