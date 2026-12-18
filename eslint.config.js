// Lint for the game modules (docs/engine, docs/rooms, docs/audio) and the node tools.
// Catches missing imports, typos in names and dead code after refactors.
const globals = require('globals');

module.exports = [
  {
    files: ['docs/engine/**/*.js', 'docs/rooms/**/*.js', 'docs/audio/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.browser, Howl: 'readonly', Howler: 'readonly' } },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-shadow-restricted-names': 'error'
    }
  },
  {
    files: ['tools/*.js', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: { ...globals.node, ...globals.browser } },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }] }
  }
];
