module.exports = {
    darkMode: 'class',
    theme: {
      extend: {
        colors: {
          parish: {
            blue:   'var(--parish-blue)',
            gold:   'var(--parish-gold)',
            danger: 'var(--parish-danger)',
            power:  'var(--parish-power)',
            surface:'var(--parish-surface)',
            border: 'var(--parish-border)',
            purple: 'var(--parish-purple)',
            green:  'var(--parish-green)',
          },
          background: 'var(--background)',
          foreground: 'var(--foreground)',
          muted: { DEFAULT: 'var(--muted)', foreground: 'var(--muted-foreground)' },
        },
        fontFamily: {
          sans: ['Inter','ui-sans-serif','system-ui','sans-serif'],
          serif: ['Lora','Georgia','serif'],
        },
      }
    }
  };
