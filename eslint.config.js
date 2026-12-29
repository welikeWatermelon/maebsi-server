import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import { flatConfigs as importConfigs } from 'eslint-plugin-import';
import tseslint from 'typescript-eslint';

// 규칙의 이유와 출처는 docs/conventions.md에 있다. 규칙을 바꾸면 문서도 같이 바꾼다.

/** 기능 모듈이 다른 기능을 가져다 쓸 수 있는 방향. 화살표 반대로는 못 쓴다. */
const FEATURE_ZONES = [
  {
    target: './src/weather',
    from: ['./src/images', './src/outfits', './src/devices'],
  },
  {
    target: './src/images',
    from: ['./src/weather', './src/outfits', './src/devices'],
  },
  { target: './src/outfits', from: './src/devices' },
];

/** 기반 코드는 기능을 모른다. */
const SHARED_ZONES = ['clock', 'common', 'config', 'database', 'jobs'].map(
  (folder) => ({
    target: `./src/${folder}`,
    from: ['./src/weather', './src/images', './src/outfits', './src/devices'],
  }),
);

export default tseslint.config(
  { ignores: ['dist/', 'node_modules/', 'data/', 'coverage/'] },
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [
      tseslint.configs.recommendedTypeChecked,
      importConfigs.typescript,
    ],
    plugins: {
      import: importConfigs.recommended.plugins.import,
      'check-file': checkFile,
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: { 'import/resolver': { typescript: true } },
    rules: {
      // 스파게티 코드를 막는 규칙. 숫자는 ESLint 기본값이고 complexity만 더 엄격하다.
      complexity: ['error', 10],
      'max-depth': 'error',
      'max-lines': 'error',
      'max-lines-per-function': 'error',
      // 구조를 지키는 규칙
      'import/no-cycle': 'error',
      'import/no-default-export': 'error',
      'import/no-restricted-paths': [
        'error',
        { zones: [...FEATURE_ZONES, ...SHARED_ZONES] },
      ],
      'import/order': ['error', { alphabetize: { order: 'asc' } }],
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.ts': 'KEBAB_CASE' },
        { ignoreMiddleExtensions: true },
      ],
      'check-file/folder-naming-convention': [
        'error',
        { 'src/**/': 'KEBAB_CASE' },
      ],
    },
  },
  {
    files: ['**/*.controller.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '\\.repository\\.js$',
              message: '컨트롤러는 서비스만 부른다.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex:
                '^@nestjs/|^pg$|\\.(service|repository|controller|client)\\.js$',
              message:
                'domain은 프레임워크와 DB를 모르는 순수 함수와 타입만 둔다.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.spec.ts', 'test/**'],
    rules: { 'max-lines': 'off', 'max-lines-per-function': 'off' },
  },
  {
    files: ['*.config.ts', '*.config.e2e.ts'],
    rules: { 'import/no-default-export': 'off' },
  },
  prettier,
);
