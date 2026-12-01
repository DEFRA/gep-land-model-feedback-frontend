import { globalIgnores } from 'eslint/config'
import { neostandard, resolveIgnoresFromGitignore } from 'neostandard'

export default [
  globalIgnores(resolveIgnoresFromGitignore()),
  ...neostandard({
    env: ['node', 'vitest'],
    noJsx: true
  }),
  {
    rules: {
      curly: ['error', 'all'],
      'consistent-return': 'error'
    }
  },
  {
    files: ['src/**/*.js'],
    ignores: ['**/*.test.js', '**/test-helpers/**'],
    rules: {
      'no-magic-numbers': ['error', {
        ignore: [-1, 0, 1],
        ignoreArrayIndexes: true,
        enforceConst: true
      }]
    }
  }
]
