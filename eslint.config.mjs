import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

const eslintConfig = [
  {
    ignores: ['.next/**', 'dist/**', 'node_modules/**', 'public/pdf.worker.min.mjs'],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  firebaseRulesPlugin.configs['flat/recommended'],
  {
    rules: {
      '@next/next/no-img-element': 'off',
    },
  },
];

export default eslintConfig;
