import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['**/node_modules/', '**/dist/', 'coverage/', 'backend/data/'] },
  js.configs.recommended,
  {
    files: ['frontend/**/*.{js,jsx,mjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: globals.browser
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn'
    }
  },
  {
    files: ['frontend/tests/**'],
    languageOptions: { globals: { ...globals.browser, ...globals.vitest, ...globals.node } }
  },
  {
    files: ['backend/**/*.cjs'],
    languageOptions: { ecmaVersion: 'latest', sourceType: 'commonjs', globals: globals.node }
  },
  {
    files: ['*.mjs', 'frontend/vite.config.mjs'],
    languageOptions: { sourceType: 'module', globals: globals.node }
  },
  {
    rules: {
      'no-unused-vars': [
        'error',
        { ignoreRestSiblings: true, caughtErrors: 'none', argsIgnorePattern: '^_' }
      ]
    }
  }
];
