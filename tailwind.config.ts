import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lacquer: {
          950: '#130806',
          900: '#1d0d08',
          800: '#2a120b',
          700: '#3a1a0d'
        },
        imperial: {
          500: '#d6a84c',
          400: '#f0cf72',
          300: '#ffe3a1',
          200: '#fff0bf'
        },
        dragon: {
          600: '#0f3d4f',
          500: '#1b637a',
          300: '#89b4c4'
        },
        tiger: {
          700: '#540c06',
          600: '#8c180e',
          500: '#bd2b1d',
          400: '#d95a4e',
          300: '#e59086'
        }
      },
      fontFamily: {
        display: ['"Noto Serif SC"', '"Songti SC"', '"STSong"', '"Noto Serif TC"', 'serif'],
        sans: ['Inter', '"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', '"Noto Sans SC"', '"Noto Sans TC"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 20px 45px rgba(0, 0, 0, 0.45)',
        gold: '0 0 0 1px rgba(240, 207, 114, 0.5), 0 18px 40px rgba(0,0,0,0.38)',
        command: '0 0 0 1px rgba(255, 240, 191, 0.28), 0 12px 26px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.34)',
        danger: '0 0 0 1px rgba(255, 176, 166, 0.24), 0 12px 26px rgba(127,25,21,0.32), inset 0 1px 0 rgba(255,255,255,0.18)',
        'inner-glow': 'inset 0 1px 0 rgba(255, 240, 191, 0.08), inset 0 0 18px rgba(0,0,0,0.28)',
        'soft-panel': '0 10px 24px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 240, 191, 0.06)'
      }
    }
  },
  plugins: []
} satisfies Config;
