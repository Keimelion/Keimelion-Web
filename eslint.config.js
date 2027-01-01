import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import nextPlugin from '@next/eslint-plugin-next'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const HEX_COLOR_PATTERN = '/#[0-9a-fA-F]{3,8}\\b/'
const HEX_COLOR_MESSAGE = 'Use a design token from src/styles/tokens.css instead of a hex colour.'

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': 'error',
      // Rejects `return value satisfies never`, our exhaustiveness check (.claude/coding-standards.md)
      '@typescript-eslint/no-unsafe-never': 'off',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=${HEX_COLOR_PATTERN}]`, message: HEX_COLOR_MESSAGE },
        { selector: `TemplateElement[value.raw=${HEX_COLOR_PATTERN}]`, message: HEX_COLOR_MESSAGE },
      ],
    },
  },
  {
    files: ['src/features/lists/components/season-landscape/landscapes/*.tsx'],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  {
    files: ['src/components/**/*.{ts,tsx}'],
    ignores: ['src/components/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*', '@/features/**', '@/data-access/*', '@/data-access/**'],
              message:
                'src/components is the feature-agnostic UI kit: pass data and callbacks through props instead of importing features or data-access (see .claude/ui-kit.md).',
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ['.next/**', 'node_modules/**'],
  },
  {
    files: ['src/components/ui/**'],
    rules: {
      '@typescript-eslint/no-deprecated': 'off',
    },
  },
)
