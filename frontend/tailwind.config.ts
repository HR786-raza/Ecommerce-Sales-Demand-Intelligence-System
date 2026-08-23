import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'sans-serif'],
        display: ['Syne', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        surface: {
          base: 'var(--surface-base)',
          1: 'var(--surface-01)',
          2: 'var(--surface-02)',
          3: 'var(--surface-03)',
          4: 'var(--surface-04)',
        },
        accent: {
          primary: 'var(--accent-primary)',
          secondary: 'var(--accent-secondary)',
          tertiary: 'var(--accent-tertiary)',
          danger: 'var(--accent-danger)',
          warm: 'var(--accent-warm)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          default: 'var(--border-default)',
          strong: 'var(--border-strong)',
          accent: 'var(--border-accent)',
        },
        tx: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          inverse: 'var(--text-inverse)',
        },
      },
      borderRadius: {
        '2xl': '14px',
        '3xl': '20px',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        'glow-accent': 'var(--shadow-glow-accent)',
      },
      animation: {
        'ambient-drift': 'ambientDrift 24s ease-in-out infinite',
        'status-blink': 'statusBlink 1.4s ease infinite',
        shimmer: 'shimmerSweep 1.4s ease infinite',
        'border-glow': 'borderGlow 2.5s ease infinite',
        'fade-up': 'fadeUp 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
    },
  },
  plugins: [],
} satisfies Config
