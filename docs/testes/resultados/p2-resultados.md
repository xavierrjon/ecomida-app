# Ennoile — Resultados dos testes (Gerenciamento de alimentos)

> Documento consolidado da execução automatizada e manual dos casos CT-013 a CT-055 implementados para a Pessoa 2. Nenhum arquivo de implementação do aplicativo foi alterado.

## 1. Identificação

| Campo | Valor |
|---|---|
| Responsável | Ennoile (Pessoa 2) |
| Escopo | Cadastro, visualização e seleção, edição e exclusão, desempenho e fluxo principal de gerenciamento de alimentos |
| Casos atribuídos | CT-013, CT-014, CT-015, CT-016, CT-017, CT-018, CT-019, CT-020, CT-021, CT-022, CT-023, CT-024, CT-025, CT-026, CT-027, CT-028, CT-045, CT-046, CT-047 e CT-055 |
| Pasta dos testes | `tests/p2-gerenciamento-alimentos/` |
| Relatório | `docs/testes/resultados/p2-resultados.md` |
| Ambiente automatizado | Jest + React Native Testing Library + `jest-expo` |
| Ambiente manual | Samsung Galaxy S20 FE, Android |
| Conta utilizada | Ennoile |
| Data automatizada | 09/12/2026 |
| Data manual | 08/12/2026 |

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

## 3. Ambiente de execução manual

| Campo | Valor |
|---|---|
| Testador | Ennoile |
| Data | 08/12/2026 |
| Dispositivo | Samsung Galaxy S20 FE |
| Sistema | Android |
| Conta utilizada | Ennoile |
| Ambiente | Aplicativo EcoMida instalado e executado em dispositivo físico |
| Evidências | Prints da execução fornecidos pelo testador |

Os resultados manuais foram obtidos pela observação direta da interface e das ações realizadas no aplicativo. Os prints documentam telas de listagem, cadastro, validações, edição, alteração de status e exclusão.

## 4. Arquivos automatizados criados

```text
tests/p2-gerenciamento-alimentos/
├── CT-013-019-cadastro.component.test.tsx
├── CT-020-023-visualizacao.component.test.tsx
├── CT-024-028-edicao-exclusao.component.test.tsx
├── CT-045-047-desempenho.component.test.tsx
└── CT-055-fluxo-principal.component.test.tsx
```

## 5. Comandos executados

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

## 6. Resumo da execução automatizada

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

## 7. Detalhamento automatizado por caso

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

## 8. Resultados dos testes manuais

### 8.1 Contagens

| Métrica | Resultado |
|---|---:|
| Casos executados manualmente | 20 |
| Aprovados | 16 |
| Parciais | 2 |
| Reprovados | 2 |
| Bloqueados | 0 |

Resumo por área:

| Área | Casos | Aprovados | Parciais | Reprovados |
|---|---:|---:|---:|---:|
| Cadastro | CT-013 a CT-019 | 5 | 1 | 1 |
| Visualização e seleção | CT-020 a CT-023 | 4 | 0 | 0 |
| Edição e exclusão | CT-024 a CT-028 | 3 | 1 | 1 |
| Desempenho | CT-045 a CT-047 | 3 | 0 | 0 |
| Fluxo principal | CT-055 | 1 | 0 | 0 |

### 8.2 Detalhamento por caso

| CT | Resultado manual | Síntese do que foi observado |
|---|---|---|
| CT-013 | Aprovado | Cadastro concluído com dados válidos e alimento disponibilizado na listagem. |
| CT-014 | Aprovado | Ao deixar o nome vazio, o aplicativo apresentou mensagem solicitando o nome do alimento. |
| CT-015 | Aprovado | A tentativa de cadastrar uma data inexistente foi impedida pela interface. |
| CT-016 | Parcial | O seletor de data da interface não permitiu informar o formato inválido `2026/20/12`; o teste unitário associado foi reprovado por não validar essa entrada. |
| CT-017 | Aprovado | A quantidade zero não foi aceita no cadastro. |
| CT-018 | Reprovado | O aplicativo permitiu informar uma quantidade negativa. |
| CT-019 | Aprovado | A quantidade mínima válida foi aceita e o alimento foi cadastrado. |
| CT-020 | Aprovado | Os alimentos ativos cadastrados foram apresentados corretamente nos cards. |
| CT-021 | Aprovado | A tela vazia exibiu o estado apropriado e a orientação para adicionar um alimento. |
| CT-022 | Aprovado | O card foi localizado e selecionado, apresentando os dados correspondentes ao alimento. |
| CT-023 | Aprovado | Apenas os alimentos ativos apareceram na aba Ativos. |
| CT-024 | Aprovado | Nome, quantidade ou validade puderam ser alterados e exibidos na listagem após salvar. |
| CT-025 | Parcial | O seletor de data impediu informar `31/02/2026` na interface; o teste unitário foi reprovado por não realizar essa validação no código. |
| CT-026 | Reprovado | A edição permitiu alterar a quantidade para zero, apesar do requisito exigir quantidade maior que zero. |
| CT-027 | Aprovado | O alimento foi excluído após a confirmação da exclusão. |
| CT-028 | Aprovado | O alimento excluído deixou de aparecer na listagem principal. |
| CT-045 | Aprovado | A listagem foi carregada e apresentada em até aproximadamente 2 segundos. |
| CT-046 | Aprovado | Os detalhes foram apresentados em até aproximadamente 2 segundos após a seleção. |
| CT-047 | Aprovado | A atualização foi concluída em até aproximadamente 2 segundos. |
| CT-055 | Aprovado | Cadastro, seleção, edição e alteração de status foram localizados e executados de forma intuitiva no fluxo principal. |

## 8. Resultados dos testes manuais

### 8.1 Contagens

| Métrica | Resultado |
|---|---:|
| Casos executados manualmente | 20 |
| Aprovados | 16 |
| Parciais | 2 |
| Reprovados | 2 |
| Bloqueados | 0 |

Resumo por área:

| Área | Casos | Aprovados | Parciais | Reprovados |
|---|---:|---:|---:|---:|
| Cadastro | CT-013 a CT-019 | 5 | 1 | 1 |
| Visualização e seleção | CT-020 a CT-023 | 4 | 0 | 0 |
| Edição e exclusão | CT-024 a CT-028 | 3 | 1 | 1 |
| Desempenho | CT-045 a CT-047 | 3 | 0 | 0 |
| Fluxo principal | CT-055 | 1 | 0 | 0 |

### 8.2 Detalhamento por caso

| CT | Resultado manual | Síntese do que foi observado |
|---|---|---|
| CT-013 | Aprovado | Cadastro concluído com dados válidos e alimento disponibilizado na listagem. |
| CT-014 | Aprovado | Ao deixar o nome vazio, o aplicativo apresentou mensagem solicitando o nome do alimento. |
| CT-015 | Aprovado | A tentativa de cadastrar uma data inexistente foi impedida pela interface. |
| CT-016 | Parcial | O seletor de data da interface não permitiu informar o formato inválido `2026/20/12`; o teste unitário associado foi reprovado por não validar essa entrada. |
| CT-017 | Aprovado | A quantidade zero não foi aceita no cadastro. |
| CT-018 | Reprovado | O aplicativo permitiu informar uma quantidade negativa. |
| CT-019 | Aprovado | A quantidade mínima válida foi aceita e o alimento foi cadastrado. |
| CT-020 | Aprovado | Os alimentos ativos cadastrados foram apresentados corretamente nos cards. |
| CT-021 | Aprovado | A tela vazia exibiu o estado apropriado e a orientação para adicionar um alimento. |
| CT-022 | Aprovado | O card foi localizado e selecionado, apresentando os dados correspondentes ao alimento. |
| CT-023 | Aprovado | Apenas os alimentos ativos apareceram na aba Ativos. |
| CT-024 | Aprovado | Nome, quantidade ou validade puderam ser alterados e exibidos na listagem após salvar. |
| CT-025 | Parcial | O seletor de data impediu informar `31/02/2026` na interface; o teste unitário foi reprovado por não realizar essa validação no código. |
| CT-026 | Reprovado | A edição permitiu alterar a quantidade para zero, apesar do requisito exigir quantidade maior que zero. |
| CT-027 | Aprovado | O alimento foi excluído após a confirmação da exclusão. |
| CT-028 | Aprovado | O alimento excluído deixou de aparecer na listagem principal. |
| CT-045 | Aprovado | A listagem foi carregada e apresentada em até aproximadamente 2 segundos. |
| CT-046 | Aprovado | Os detalhes foram apresentados em até aproximadamente 2 segundos após a seleção. |
| CT-047 | Aprovado | A atualização foi concluída em até aproximadamente 2 segundos. |
| CT-055 | Aprovado | Cadastro, seleção, edição e alteração de status foram localizados e executados de forma intuitiva no fluxo principal. |

### 8.3 Observações dos testes manuais

- Os testes foram executados no Samsung Galaxy S20 FE em Android, em 08/12/2026, com a conta `Ennoile`.
- Os prints mostram a listagem com diferentes estados ativos, consumidos e descartados, além dos modais de cadastro, edição e confirmação de exclusão.
- O usuário informou que o seletor nativo impede datas inválidas no front-end, mas os testes unitários relacionados reproduzem entradas inválidas e não encontram validação no componente.
- O CT-018 e o CT-026 evidenciam que quantidades negativas e iguais a zero podem ser exibidas ou mantidas na interface.
- Os testes de desempenho não registraram latências superiores ao limite esperado nos fluxos observados.

### 8.4 Evidências em imagens — testes manuais

| Evidência | Evidência | Evidência |
|---|---|---|
| <img src="../evidencias/pessoa2/imagens/CT-13.jpeg" width="180"><br>**CT-013 — Cadastro válido** | <img src="../evidencias/pessoa2/imagens/CT-14.jpeg" width="180"><br>**CT-014 — Nome obrigatório** | <img src="../evidencias/pessoa2/imagens/CT-15.jpeg" width="180"><br>**CT-015 — Validação de data** |
| <img src="../evidencias/pessoa2/imagens/CT-17.jpeg" width="180"><br>**CT-017 — Quantidade zero** | <img src="../evidencias/pessoa2/imagens/CT-18.jpeg" width="180"><br>**CT-018 — Quantidade negativa** | <img src="../evidencias/pessoa2/imagens/CT-19.jpeg" width="180"><br>**CT-019 — Quantidade mínima** |
| <img src="../evidencias/pessoa2/imagens/CT-20.jpeg" width="180"><br>**CT-020 — Listagem** | <img src="../evidencias/pessoa2/imagens/CT-21.jpeg" width="180"><br>**CT-021 — Lista vazia** | <img src="../evidencias/pessoa2/imagens/CT-22.jpeg" width="180"><br>**CT-022 — Seleção** |
| <img src="../evidencias/pessoa2/imagens/CT-23.1.jpeg" width="180"><br>**CT-023 — Aba ativos** | <img src="../evidencias/pessoa2/imagens/CT-23,2.jpeg" width="180"><br>**CT-023 — Contadores** | <img src="../evidencias/pessoa2/imagens/CT-24,1.jpeg" width="180"><br>**CT-024 — Dados atuais** |
| <img src="../evidencias/pessoa2/imagens/CT-24,2.jpeg" width="180"><br>**CT-024 — Modal de edição** | <img src="../evidencias/pessoa2/imagens/CT-26.jpeg" width="180"><br>**CT-026 — Quantidade zero** | <img src="../evidencias/pessoa2/imagens/CT-27.1.jpeg" width="180"><br>**CT-027 — Selecionar alimento** |
| <img src="../evidencias/pessoa2/imagens/CT-27.2.jpeg" width="180"><br>**CT-027 — Confirmar exclusão** | <img src="../evidencias/pessoa2/imagens/CT-27.3.jpeg" width="180"><br>**CT-027 — Confirmada** | <img src="../evidencias/pessoa2/imagens/CT-28.jpeg" width="180"><br>**CT-028 — Estado após exclusão** |

> Não foram fornecidas imagens específicas para os casos CT-016, CT-025, CT-045, CT-046, CT-047 e CT-055 nesta pasta.

## 9. Tabela consolidada dos casos

| CT | Automatizado | Manual | Final / consolidado | Observações |
|---|---|---|---|---|
| CT-013 | Aprovado | Aprovado | **Aprovado** | Ambos confirmaram o cadastro válido. |
| CT-014 | Aprovado | Aprovado | **Aprovado** | Nome vazio bloqueado. |
| CT-015 | Reprovado | Aprovado | **Reprovado** | O front impediu a entrada; o componente unitário não valida a data no fluxo testado. |
| CT-016 | Reprovado | Parcial | **Parcial** | Seletor nativo impede formato inválido; falta validação robusta no componente testado. |
| CT-017 | Reprovado | Aprovado | **Reprovado** | Manual bloqueou quantidade zero; automação não detectou o alerta específico. |
| CT-018 | Reprovado | Reprovado | **Reprovado** | Quantidade negativa aceita. |
| CT-019 | Aprovado | Aprovado | **Aprovado** | Quantidade 1 aceita. |
| CT-020 | Aprovado | Aprovado | **Aprovado** | Cards ativos exibidos. |
| CT-021 | Aprovado | Aprovado | **Aprovado** | Estado vazio exibido corretamente. |
| CT-022 | Aprovado | Aprovado | **Aprovado** | Seleção e dados apresentados. |
| CT-023 | Aprovado | Aprovado | **Aprovado** | Apenas ativos na aba correspondente. |
| CT-024 | Aprovado | Aprovado | **Aprovado** | Atualização exibida corretamente. |
| CT-025 | Reprovado | Parcial | **Parcial** | Seletor impede data inválida; componente não possui validação testada. |
| CT-026 | Reprovado | Reprovado | **Reprovado** | Quantidade zero aceita na edição. |
| CT-027 | Aprovado | Aprovado | **Aprovado** | Exclusão confirmada. |
| CT-028 | Aprovado | Aprovado | **Aprovado** | Alimento excluído não permanece na listagem. |
| CT-045 | Aprovado | Aprovado | **Aprovado** | Carregamento dentro do limite observado. |
| CT-046 | Aprovado | Aprovado | **Aprovado** | Seleção dentro do limite observado. |
| CT-047 | Aprovado | Aprovado | **Aprovado** | Atualização dentro do limite observado. |
| CT-055 | Aprovado | Aprovado | **Aprovado** | Fluxo principal aprovado em ambos os modos. |

Resumo consolidado: **14 aprovados, 2 parciais e 4 reprovados**.

## 10. Defeitos observados

### BUG-P2-01 — Validação automática de datas não coberta pelo componente

- **Casos:** CT-015, CT-016 e CT-025.
- **Comportamento esperado:** impedir datas inexistentes e formatos inválidos, inclusive em chamadas diretas ao componente ou ao serviço.
- **Comportamento observado:** o seletor nativo impediu a entrada inválida durante os testes manuais, mas os testes automatizados não detectaram validação correspondente no componente unitário.
- **Status:** aberto — validação de front existe parcialmente pelo seletor, mas falta comprovação na camada do componente.

### BUG-P2-02 — Quantidades menores ou iguais a zero aceitas em cenários negativos

- **Casos:** CT-017, CT-018 e CT-026.
- **Comportamento esperado:** impedir quantidade igual a zero ou negativa e informar que a quantidade deve ser maior que zero.
- **Comportamento observado:** o cadastro manual bloqueou a quantidade zero, enquanto a automação não detectou o alerta específico; quantidade negativa foi aceita no cadastro e quantidade zero foi aceita na edição.
- **Status:** aberto.

## 11. Observações técnicas

- Os testes manuais foram realizados no Samsung Galaxy S20 FE, Android, em 08/12/2026, com a conta `Ennoile`.
- Os testes de desempenho medem o tempo em ambiente Jest controlado e também foram observados manualmente; nenhuma latência superior a 2 segundos foi registrada nos prints fornecidos.
- Os testes de cadastro e edição simulam o DateTimePicker e textos de data diretamente no componente automatizado.
- Os resultados automatizados não substituem a execução manual em dispositivo físico.
- Nenhum defeito foi corrigido no código do aplicativo e nenhuma asserção foi enfraquecida.

## 12. Evidências

- [Pasta de prints dos testes manuais](../evidencias/pessoa2/imagens/) 
- [`CT-013-019.txt`](../evidencias/pessoa2/CT-013-019.txt)
- [`CT-020-023.txt`](../evidencias/pessoa2/CT-020-023.txt)
- [`CT-024-028.txt`](../evidencias/pessoa2/CT-024-028.txt)
- [`CT-045-047.txt`](../evidencias/pessoa2/CT-045-047.txt)
- [`CT-055.txt`](../evidencias/pessoa2/CT-055.txt)
