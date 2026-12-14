const { FlatCompat } = require('@eslint/eslintrc');
const js = require('@eslint/js');
const globals = require('globals');
const babelParser = require('@babel/eslint-parser');
const reactPlugin = require('eslint-plugin-react');
const prettierPlugin = require('eslint-plugin-prettier');
const prettierConfig = require('eslint-config-prettier');
const noCommentsPlugin = require('eslint-plugin-no-comments');

const compat = new FlatCompat({ baseDirectory: __dirname });

module.exports = [
  {
    // .eslintignore 已不再支援（ESLint 9 移除），原內容搬到這裡
    ignores: ['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'public/libs/**'],
  },
  js.configs.recommended,
  // eslint-config-next 目前實際安裝版本仍是 legacy shareable-config 格式（extends 字串），
  // 沒有原生 flat 導出，用官方 codemod 建議的 FlatCompat 相容層轉譯
  ...compat.extends('next/core-web-vitals'),
  reactPlugin.configs.flat.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.commonjs,
        ...globals.jest,
        React: 'writable',
      },
      parser: babelParser,
      ecmaVersion: 2022,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    plugins: {
      prettier: prettierPlugin,
      'no-comments': noCommentsPlugin,
    },
    rules: {
      ...prettierConfig.rules,
      'prettier/prettier': 'error',
      'arrow-body-style': 'off',
      'prefer-arrow-callback': 'off',
      'react/prop-types': 'off',
      'react/jsx-uses-vars': 'error',
      'react/react-in-jsx-scope': 'off',
      '@next/next/no-img-element': 'off',
      'no-console': 'off',
      'require-yield': 'off',
      curly: ['error', 'all'],
      'no-comments/disallowComments': [
        'warn',
        {
          allow: ['TODO', 'FIXME', 'NOTE', 'DEBUG', 'UNUSED', 'TYPE'],
        },
      ],
    },
  },
];
