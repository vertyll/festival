import eslint from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

const effectRules = [
  'error',
  {
    selector: "ClassBody CallExpression[callee.name='effect']:not(MethodDefinition[kind='constructor'] *)",
    message: 'Create effect() in the constructor.',
  },
  {
    selector: "CallExpression[callee.name='effect'] > ArrowFunctionExpression > BlockStatement",
    message: 'An effect calls one private method: effect(() => this.handleChange()).',
  },
];

function selectors(prefix) {
  return {
    '@angular-eslint/component-selector': [
      'error',
      [
        { type: 'element', prefix, style: 'kebab-case' },
        { type: 'attribute', prefix, style: 'camelCase' },
      ],
    ],
    '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix, style: 'camelCase' }],
  };
}

/** What an application takes from the shared code, or a module from the rest of it. */
function boundaries(files, patterns) {
  return { files: [files], rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

const keycloakThroughIndex = {
  regex: '(^|/)keycloak/.+',
  message: 'Use the keycloak module through what its index exports.',
};

export default defineConfig(
  { ignores: ['.angular/**', 'dist/**', 'out-tsc/**', 'coverage/**'] },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strict,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      'no-restricted-syntax': effectRules,
      // A component may be all template.
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
    },
  },
  { files: ['projects/**/*.ts'], ignores: ['**/*.spec.ts'], rules: selectors('app') },
  boundaries('projects/{admin,page}/**/*.ts', [
    keycloakThroughIndex,
    { regex: '^(\\.\\./){3,}(admin|page|shared)/', message: 'Import what is shared from @festival/shared.' },
  ]),
  boundaries('projects/shared/**/*.ts', [
    keycloakThroughIndex,
    { regex: '^@festival/', message: 'The shared code names its own files relatively.' },
  ]),
  {
    // A test takes an element it knows is there, and its host component is no part of the application.
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@angular-eslint/component-selector': 'off',
    },
  },
  {
    files: ['**/*.html'],
    ignores: ['**/index.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
  },
  prettier,
  {
    // Comments only: Prettier keeps code to its width but never wraps a comment.
    files: ['**/*.{ts,mjs}'],
    plugins: { '@stylistic': stylistic },
    rules: {
      '@stylistic/max-len': ['error', { code: Number.MAX_SAFE_INTEGER, comments: 120, ignoreUrls: true }],
    },
  },
);
