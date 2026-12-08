# Evidência automatizada — CT-035 a CT-041 (Johnny)

> Arquivo gerado automaticamente a partir de `../resultados/results-serial-2026-12-08.json`.
> Execução: 08/12/2026, `npx jest tests/p3-status-alertas-sincronizacao --runInBand --json`.
> Saída completa do terminal: `../terminal/logs/execucao-serial-2026-12-08.log`.

| CT | Suíte | Testes | Aprovados | Reprovados | Resultado da suíte |
|---|---|---:|---:|---:|---|
| CT-035 | `CT-035-alerta-proximo-vencimento.test.ts` | 1 | 1 | 0 | Aprovada |
| CT-036 | `CT-036-sem-alerta-consumido.test.ts` | 1 | 1 | 0 | Aprovada |
| CT-037 | `CT-037-sem-alerta-descartado.test.ts` | 1 | 1 | 0 | Aprovada |
| CT-038 | `CT-038-alterar-antecedencia.test.tsx` | 2 | 1 | 1 | Reprovada |
| CT-039 | `CT-039-desativar-notificacoes.test.tsx` | 2 | 1 | 1 | Reprovada |
| CT-040 | `CT-040-respeitar-antecedencia.test.ts` | 6 | 4 | 2 | Reprovada |
| CT-041 | `CT-041-persistencia-preferencias.test.tsx` | 2 | 1 | 1 | Reprovada |

**Total da área:** 7 suítes, 15 testes individuais, 10 aprovados e 5 reprovados.

## Mensagens de falha registradas pelo Jest

### `CT-038-alterar-antecedencia.test.tsx`

- **persiste a antecedência alterada para 5 dias (RN07)**

```text
Error: expect(received).toBe(expected) // Object.is equality
Expected: 5
Received: 3
    at Object.toBe (/home/johnny/Estudos/faculdade/ecomida-app/tests/p3-status-alertas-sincronizacao/alertas/CT-038-alterar-antecedencia.test.tsx:121:24)
    at Generator.next (<anonymous>)
    at asyncGeneratorStep (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/@babel/runtime/helpers/asyncToGenerator.js:3:17)
    at _next (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/@babel/runtime/helpers/asyncToGenerator.js:17:9)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
```

### `CT-039-desativar-notificacoes.test.tsx`

- **não gera alerta depois de desativar as notificações**

```text
Error: expect(received).toHaveLength(expected)
Expected length: 0
Received length: 1
Received array:  [{"id": "ct039", "message": "Vence em 2 dia(s)", "productName": "Iogurte QA P3", "type": "warning"}]
    at Object.toHaveLength (/home/johnny/Estudos/faculdade/ecomida-app/tests/p3-status-alertas-sincronizacao/alertas/CT-039-desativar-notificacoes.test.tsx:87:55)
    at Generator.next (<anonymous>)
    at asyncGeneratorStep (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/@babel/runtime/helpers/asyncToGenerator.js:3:17)
    at _next (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/@babel/runtime/helpers/asyncToGenerator.js:17:9)
```

### `CT-040-respeitar-antecedencia.test.ts`

- **validade em 5 dia(s) gera alerta = false (antecedência configurada: 3 dias)**

```text
Error: expect(received).toBe(expected) // Object.is equality
Expected: false
Received: true
    at toBe (/home/johnny/Estudos/faculdade/ecomida-app/tests/p3-status-alertas-sincronizacao/alertas/CT-040-respeitar-antecedencia.test.ts:45:27)
    at Object.<anonymous> (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/jest-each/build/index.js:80:140)
    at Promise.finally.completed (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/jest-circus/build/jestAdapterInit.js:1834:28)
    at new Promise (<anonymous>)
    at callAsyncCircusFn (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/jest-circus/build/jestAdapterInit.js:1774:10)
```

- **validade em 4 dia(s) gera alerta = false (antecedência configurada: 3 dias)**

```text
Error: expect(received).toBe(expected) // Object.is equality
Expected: false
Received: true
    at toBe (/home/johnny/Estudos/faculdade/ecomida-app/tests/p3-status-alertas-sincronizacao/alertas/CT-040-respeitar-antecedencia.test.ts:45:27)
    at Object.<anonymous> (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/jest-each/build/index.js:80:140)
    at Promise.finally.completed (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/jest-circus/build/jestAdapterInit.js:1834:28)
    at new Promise (<anonymous>)
    at callAsyncCircusFn (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/jest-circus/build/jestAdapterInit.js:1774:10)
```

### `CT-041-persistencia-preferencias.test.tsx`

- **mantém a antecedência alterada para 5 dias após sair e entrar**

```text
Error: expect(received).toBe(expected) // Object.is equality
Expected: 5
Received: 3
    at Object.toBe (/home/johnny/Estudos/faculdade/ecomida-app/tests/p3-status-alertas-sincronizacao/alertas/CT-041-persistencia-preferencias.test.tsx:122:24)
    at Generator.next (<anonymous>)
    at asyncGeneratorStep (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/@babel/runtime/helpers/asyncToGenerator.js:3:17)
    at _next (/home/johnny/Estudos/faculdade/ecomida-app/node_modules/@babel/runtime/helpers/asyncToGenerator.js:17:9)
    at processTicksAndRejections (node:internal/process/task_queues:104:5)
```

