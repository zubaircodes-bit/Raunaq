import { useState, useEffect } from 'react';

function App() {
  const [theme] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const root = document.documentElement;
    const apply = (t: string) => {
      root.removeAttribute('data-theme');
      if (t === 'system') {
        const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.setAttribute('data-theme', system);
        return;
      }
      root.setAttribute('data-theme', t);
    };
    apply(theme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (theme === 'system') apply(theme);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  return (
    <main>
      <header style={{ padding: 'var(--space-4)' }}>
        <h1 style={{ fontSize: 'var(--type-scale-4)', letterSpacing: '-0.02em' }}>Raunaq</h1>
        <p
          style={{
            color: 'var(--color-text-muted)',
            fontSize: 'var(--type-scale-0)',
            marginTop: 'var(--space-1)',
          }}
        >
          Tech and design events in Pakistan
        </p>
      </header>
      <section style={{ padding: 'var(--space-4)', flex: 1 }}>
        <p>Scaffold ready. Browse, Saved, Submit, and Settings screens come next.</p>
      </section>
    </main>
  );
}

export default App;
