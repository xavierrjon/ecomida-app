# Evidência automatizada — CT-056 a CT-060 (Johnny)

> Arquivo gerado automaticamente a partir de `../resultados/results-serial-2026-12-08.json`.
> Execução: 08/12/2026, `npx jest tests/p3-status-alertas-sincronizacao --runInBand --json`.
> Saída completa do terminal: `../terminal/logs/execucao-serial-2026-12-08.log`.

| CT | Suíte | Testes | Aprovados | Reprovados | Resultado da suíte |
|---|---|---:|---:|---:|---|
| CT-056 | `CT-056-sincronizar-criacao.test.ts` | 1 | 1 | 0 | Aprovada |
| CT-057 | `CT-057-sincronizar-alteracao.test.ts` | 1 | 1 | 0 | Aprovada |
| CT-058 | `CT-058-falha-conexao-cadastro.test.tsx` | 1 | 0 | 1 | Reprovada |
| CT-059 | `CT-059-falha-conexao-edicao.test.tsx` | 1 | 0 | 1 | Reprovada |
| CT-060 | `CT-060-carregar-sem-internet.test.tsx` | 1 | 0 | 1 | Reprovada |

**Total da área:** 5 suítes, 5 testes individuais, 2 aprovados e 3 reprovados.

## Mensagens de falha registradas pelo Jest

### `CT-058-falha-conexao-cadastro.test.tsx`

- **informa o usuário e não cria dado quando o cadastro falha por rede**

```text
Error: Unable to find an element with text: /sem conex[ãa]o|sem internet|indispon[íi]vel|n[ãa]o foi poss[íi]vel|falha (de )?conex[ãa]o|erro de conex[ãa]o/i
[36m<View>[39m
  [36m<View>[39m
    [36m<Image />[39m
    [36m<View>[39m
      [36m<View[39m
        [33maccessible[39m=[32m{true}[39m
      [36m>[39m
```

### `CT-059-falha-conexao-edicao.test.tsx`

- **informa o usuário e preserva os valores anteriores quando a edição falha**

```text
Error: Unable to find an element with text: /sem conex[ãa]o|sem internet|indispon[íi]vel|n[ãa]o foi poss[íi]vel|falha (de )?conex[ãa]o|erro de conex[ãa]o/i
[36m<View>[39m
  [36m<View>[39m
    [36m<Image />[39m
    [36m<View>[39m
      [36m<View[39m
        [33maccessible[39m=[32m{true}[39m
      [36m>[39m
```

### `CT-060-carregar-sem-internet.test.tsx`

- **mostra uma mensagem de indisponibilidade quando a listagem falha**

```text
Error: Unable to find an element with text: /sem conex[ãa]o|sem internet|indispon[íi]vel|n[ãa]o foi poss[íi]vel carregar|falha (de )?conex[ãa]o|erro de conex[ãa]o|erro ao carregar/i
[36m<View>[39m
  [36m<View>[39m
    [36m<Image />[39m
    [36m<View>[39m
      [36m<View[39m
        [33maccessible[39m=[32m{true}[39m
      [36m>[39m
```

