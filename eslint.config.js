// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    rules: {
      // O projeto carrega dados em efeitos assíncronos. A regra não distingue
      // atualizações de estado após `await` de um setState síncrono no efeito.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
]);
