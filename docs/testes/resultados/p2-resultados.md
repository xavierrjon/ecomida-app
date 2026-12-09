# Ennoile — Resultados dos testes (Gerenciamento de alimentos)

> Documento consolidado da execução automatizada dos casos CT-013 a CT-055 implementados para a Pessoa 2. Nenhum arquivo de implementação do aplicativo foi alterado.

## 1. Identificação

| Campo | Valor |
|---|---|
| Responsável | Pessoa 2 |
| Escopo | Cadastro, visualização e seleção, edição e exclusão, desempenho e fluxo principal de gerenciamento de alimentos |
| Casos automatizados | CT-013, CT-014, CT-015, CT-016, CT-017, CT-018, CT-019, CT-020, CT-021, CT-022, CT-023, CT-024, CT-025, CT-026, CT-027, CT-028, CT-045, CT-046, CT-047 e CT-055 |
| Pasta dos testes | `tests/p2-gerenciamento-alimentos/` |
| Relatório | `docs/testes/resultados/p2-resultados.md` |
| Ambiente automatizado | Jest + React Native Testing Library + `jest-expo` |
| Data da execução | 09/12/2026 |

## 2. Ambiente de execução automatizada

| Campo | Valor |
|---|---|
| Sistema | Windows |
| Aplicativo | EcoMida — Expo SDK 58 / React Native 0.88.1 |
| Executor | Jest 30.5.2 |
| Preset | `jest-expo` |
| Biblioteca de componentes | `@testing-library/react-native` 14.1.1 |
| Banco externo | Não utilizado nos testes automatizados descritos neste documento |
| Dispositivo físico | Não utilizado |

As operações com produtos foram validadas por componentes isolados e funções simuladas (`mock`) dos serviços. Os testes não acessaram serviços de produção.

## 3. Arquivos automatizados criados

```text
tests/p2-gerenciamento-alimentos/
├── CT-013-019-cadastro.component.test.tsx
├── CT-020-023-visualizacao.component.test.tsx
├── CT-024-028-edicao-exclusao.component.test.tsx
├── CT-045-047-desempenho.component.test.tsx
└── CT-055-fluxo-principal.component.test.tsx
```

## 4. Comandos executados

```powershell
npx jest tests/p2-gerenciamento-alimentos/CT-013-019-cadastro.component.test.tsx --verbose
npx jest tests/p2-gerenciamento-alimentos/CT-020-023-visualizacao.component.test.tsx --verbose
npx jest tests/p2-gerenciamento-alimentos/CT-024-028-edicao-exclusao.component.test.tsx --verbose
npx jest tests/p2-gerenciamento-alimentos/CT-045-047-desempenho.component.test.tsx --verbose
npx jest tests/p2-gerenciamento-alimentos/CT-055-fluxo-principal.component.test.tsx --verbose
```

Para executar toda a pasta P2:

```powershell
npx jest tests/p2-gerenciamento-alimentos --verbose
```

## 5. Resumo da execução automatizada

| Métrica | Resultado |
|---|---:|
| Casos automatizados | 20 |
| Testes individuais | 20 |
| Casos/testes aprovados | 14 |
| Casos/testes reprovados | 6 |
| Suítes aprovadas | 3 |
| Suítes reprovadas | 2 |
| Suítes executadas | 5 |

> A contagem acima considera um caso por teste individual na execução automatizada.

Resumo por área:

| Área | Casos | Aprovados | Reprovados |
|---|---:|---:|---:|
| Cadastro | CT-013 a CT-019 | 3 | 4 |
| Visualização e seleção | CT-020 a CT-023 | 4 | 0 |
| Edição e exclusão | CT-024 a CT-028 | 3 | 2 |
| Desempenho | CT-045 a CT-047 | 3 | 0 |
| Fluxo principal | CT-055 | 1 | 0 |

## 6. Detalhamento por caso

| CT | Título | Abordagem executada | Resultado | Evidência observada |
|---|---|---|---|---|
| CT-013 | Cadastro de alimento com dados válidos | RNTL: modal de cadastro mockado pelo ambiente do teste | Aprovado | Dados válidos chamam `onSave` com nome, categoria, quantidade, unidade e validade |
| CT-014 | Cadastro sem nome | RNTL: validação do formulário | Aprovado | `onSave` não é chamado e a mensagem solicita o nome |
| CT-015 | Cadastro com data inexistente | RNTL: data simulada `31/02/2026` | Reprovado | Nenhuma mensagem de validade foi apresentada |
| CT-016 | Cadastro com formato de data inválido | RNTL: data simulada `2026/20/12` | Reprovado | Nenhuma mensagem de formato/data foi apresentada |
| CT-017 | Cadastro com quantidade zero | RNTL: quantidade `0` | Reprovado | Nenhuma mensagem indicando quantidade maior que zero foi apresentada |
| CT-018 | Cadastro com quantidade negativa | RNTL: quantidade `-1` | Reprovado | Nenhuma mensagem indicando quantidade maior que zero foi apresentada |
| CT-019 | Cadastro com quantidade mínima válida | RNTL: quantidade `1` | Aprovado | `onSave` recebe quantidade numérica igual a `1` |
| CT-020 | Visualizar alimentos cadastrados | RNTL: `productsService.getAll` mockado | Aprovado | Arroz, Leite e Feijão são apresentados na aba Ativos |
| CT-021 | Lista sem alimentos cadastrados | RNTL: lista vazia mockada | Aprovado | Estado vazio e orientação para adicionar alimento são exibidos |
| CT-022 | Selecionar alimento | RNTL: card selecionado e modal exibido | Aprovado | Nome, categoria, quantidade e validade são apresentados |
| CT-023 | Somente alimentos ativos | RNTL: ativos, consumidos e descartados simulados | Aprovado | Apenas o alimento ativo permanece na aba Ativos |
| CT-024 | Editar informações de alimento | RNTL: modal real com `onSave` mockado | Aprovado | Nome, validade e quantidade atualizados são enviados corretamente |
| CT-025 | Alterar validade para data inválida | RNTL: data simulada `31/02/2026` | Reprovado | Nenhuma validação de data foi acionada |
| CT-026 | Alterar quantidade para zero | RNTL: quantidade `0` | Reprovado | Nenhuma mensagem indicando quantidade maior que zero foi apresentada |
| CT-027 | Excluir alimento cadastrado | RNTL: confirmação e `onDelete` mockado | Aprovado | Confirmar exclusão chama `onDelete` com o ID do alimento |
| CT-028 | Excluído não aparece na listagem | RNTL: estado da listagem atualizado após exclusão | Aprovado | A árvore deixa de mostrar o formulário e apresenta estado vazio |
| CT-045 | Medir carregamento da lista | Mock com atraso controlado de 150 ms | Aprovado | A listagem aparece dentro do limite de 2 segundos |
| CT-046 | Medir seleção de alimento | Medição após tocar no card | Aprovado | Detalhes apresentados dentro do limite de 2 segundos |
| CT-047 | Medir atualização de alimento | Mock da atualização com atraso controlado de 150 ms | Aprovado | Atualização concluída dentro do limite de 2 segundos |
| CT-055 | Executar fluxo principal | RNTL: cadastro, seleção, edição e status em sequência | Aprovado | As ações principais são localizáveis e executáveis pelo fluxo simulando a tela principal |

## 7. Defeitos observados

### BUG-P2-01 — Datas inválidas não são rejeitadas

- **Casos:** CT-015, CT-016 e CT-025.
- **Comportamento esperado:** impedir a validade `31/02/2026`, rejeitar formatos inválidos e informar o usuário.
- **Comportamento observado:** os testes não detectaram alerta de validação de data.
- **Status:** aberto.

### BUG-P2-02 — Quantidades menor ou igual a zero não recebem alerta específico

- **Casos:** CT-017, CT-018 e CT-026.
- **Comportamento esperado:** impedir quantidade `0` ou negativa e informar que a quantidade deve ser maior que zero.
- **Comportamento observado:** os testes não detectaram o alerta específico definido pelo caso de teste.
- **Status:** aberto.

## 8. Observações técnicas

- Os testes de desempenho medem o tempo em ambiente Jest controlado, não em aparelho físico ou rede real.
- Os atrasos simulados utilizados foram inferiores a 2 segundos; portanto, os CT-045, CT-046 e CT-047 validam a execução do fluxo dentro do limite apenas no ambiente automatizado.
- Os testes de cadastro e edição simulam o DateTimePicker e textos de data diretamente no componente.
- Os resultados automatizados não substituem a execução manual em dispositivo físico.
- Nenhum defeito foi corrigido no código do aplicativo e nenhuma asserção foi enfraquecida.

## 9. Evidências

- [`CT-013-019.txt`](../evidencias/pessoa2/CT-013-019.txt)
- [`CT-020-023.txt`](../evidencias/pessoa2/CT-020-023.txt)
- [`CT-024-028.txt`](../evidencias/pessoa2/CT-024-028.txt)
- [`CT-045-047.txt`](../evidencias/pessoa2/CT-045-047.txt)
- [`CT-055.txt`](../evidencias/pessoa2/CT-055.txt)
