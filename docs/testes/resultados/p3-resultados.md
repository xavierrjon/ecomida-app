# Johnny — Resultados dos testes (Status, alertas, sincronização e falhas)

> Documento consolidado em 08/12/2026: resultados automatizados originais preservados + resultados dos testes manuais em dispositivo físico. Nenhum bug do app foi corrigido, nenhuma asserção foi enfraquecida e nenhuma falha real foi convertida em aprovação.

## 1. Identificação

| Campo | Valor |
|---|---|
| Responsável | Johnny |
| Escopo | Status dos alimentos; geração de alertas; preferências e configurações dos alertas; sincronização de dados; comportamento em falha de conexão |
| Casos atribuídos | 20: CT-029 a CT-041, CT-052, CT-053 e CT-056 a CT-060 |
| Branch | `test/p3-status-alertas-sync` |
| Commit base | `9a953fa` — `docs(test): documentar base compartilhada de testes` |
| Aplicativo | EcoMida — Expo SDK 58 / React Native 0.88.1 |
| Pasta dos testes | `tests/p3-status-alertas-sincronizacao/` |
| Relatório | `docs/testes/resultados/p3-resultados.md` |
| Ficha de coleta | [`docs/testes/fichas/ficha-coleta-pessoa3.docx`](../fichas/ficha-coleta-pessoa3.docx) |

## 2. Escopo dos testes

| Área | Casos | Modalidades |
|---|---|---|
| Status dos alimentos | CT-029, CT-030, CT-031, CT-032, CT-033, CT-034 | Automatizada |
| Geração de alertas | CT-035, CT-036, CT-037 | Automatizada + manual |
| Preferências e configurações dos alertas | CT-038, CT-039, CT-040, CT-041 | Automatizada + manual |
| Sincronização de dados | CT-056, CT-057 | Automatizada + manual |
| Falhas de conexão / offline | CT-058, CT-059, CT-060 | Automatizada + manual |
| Notificações push | CT-052, CT-053 | Não implementadas (limitação de escopo e orçamento, seção 8) |

## 3. Ambiente de execução

### 3.1 Execução automatizada

| Campo | Valor |
|---|---|
| Testador | Johnny |
| Data | 08/12/2026 |
| Sistema | Fedora Linux 44 (Workstation Edition), fuso `-04` |
| Node / npm | v24.20.0 / 11.19.0 |
| Jest | 30.5.2 (preset `jest-expo`) |
| Banco | Firebase Emulator Suite, projeto `demo-ecomida` (Auth 9099, Firestore 8080, UI 4000) |
| Host do emulador | `127.0.0.1` |
| Dispositivo físico | Não utilizado na execução automatizada |

### 3.2 Testes manuais

| Campo | Valor |
|---|---|
| Execução | Dispositivo físico, aplicativo via **Expo Go** |
| Aparelho (modelo) | iPhone 12 |
| Sistema e versão | iOS 26 |
| Versão do app / build | Não informado. O build específico instalado não foi identificado |
| Data | 08/12/2026 |
| Conta utilizada | Conta de testes criada especificamente para a execução |
| Rede | Wi-Fi |
| Evidências | 3 prints disponíveis (CT-035, CT-038 e CT-040) |

O build específico instalado no dispositivo não foi identificado. A versão do Expo SDK e do React Native apresentada na seção 3.1 corresponde ao ambiente técnico do projeto, não à identificação de um build específico instalado no iPhone.

## 4. Resultados automatizados originais (preservados)

### 4.1 Contagens

| Métrica | Resultado |
|---|---:|
| Casos atribuídos | 20 |
| Casos automatizados | 18 |
| Casos bloqueados | 2 (CT-052, CT-053) |
| Arquivos de teste Jest | 18 |
| Testes individuais | 28 |
| Testes individuais aprovados | 20 |
| Testes individuais reprovados | 8 |
| Suítes aprovadas | 11 |
| Suítes reprovadas | 7 |
| Total de suítes | 18 |
| Casos aprovados | 11 |
| Casos reprovados | 7 |
| Casos bloqueados | 2 |

Esses números são os resultados da execução automatizada original e foram preservados sem alteração. A execução foi repetida em 08/12/2026 (serial, serial com JSON e paralela), com resultados idênticos.

### 4.2 Comandos executados

```bash
npx jest tests/p3-status-alertas-sincronizacao --verbose --runInBand
npx jest tests/p3-status-alertas-sincronizacao --runInBand --json --outputFile=results-serial.json
npx jest tests/p3-status-alertas-sincronizacao --json --outputFile=results-parallel.json
```

Resultado da execução:

```text
Test Suites: 7 failed, 11 passed, 18 total
Tests:       8 failed, 20 passed, 28 total
```

Logs e JSON completos: [`automatizadas/terminal/logs/`](../evidencias/pessoa3/automatizadas/terminal/logs/) (execuções serial, paralela e verbosa) e [`automatizadas/resultados/`](../evidencias/pessoa3/automatizadas/resultados/) (JSONs do Jest).

Resumos por área: [`automatizadas/resumos/`](../evidencias/pessoa3/automatizadas/resumos/).

Registros do Firebase Emulator: [`automatizadas/firebase/`](../evidencias/pessoa3/automatizadas/firebase/).

### 4.3 Estrutura dos testes automatizados

```text
tests/p3-status-alertas-sincronizacao/
├── helpers.ts
├── network-setup.ts
├── status/        (6 arquivos) CT-029 a CT-034
├── alertas/       (7 arquivos) CT-035 a CT-041
└── sync-falhas/   (5 arquivos) CT-056 a CT-060
```

A quantidade de testes Jest (28) não corresponde à quantidade de casos funcionais (18 automatizados): um único caso pode conter vários testes parametrizados (CT-040 tem 6).

### 4.4 Detalhamento por caso (execução automatizada)

| CT | Título | Abordagem executada | Testes | Resultado |
|---|---|---|---:|---|
| CT-029 | Marcar como consumido | Integração Firestore + RNTL | 2/2 | Aprovado |
| CT-030 | Marcar como descartado | Integração Firestore + RNTL | 2/2 | Aprovado |
| CT-031 | Apenas um status ativo por vez | Unitário (mock Firestore em memória) | 1/1 | Aprovado |
| CT-032 | Alterar de ativo para descartado | Integração Firestore | 1/1 | Aprovado |
| CT-033 | Consumido sai da lista principal | RNTL (serviço mockado) | 1/1 | Aprovado |
| CT-034 | Descartado sai da lista principal | RNTL (serviço mockado) | 1/1 | Aprovado |
| CT-035 | Alerta de alimento próximo ao vencimento | Unitário + fake timers | 1/1 | Aprovado |
| CT-036 | Sem alerta para consumido | Unitário + fake timers | 1/1 | Aprovado |
| CT-037 | Sem alerta para descartado | Unitário + fake timers | 1/1 | Aprovado |
| CT-038 | Alterar antecedência do alerta | RNTL + Firestore Emulator | 1/2 | **Reprovado** |
| CT-039 | Desativar notificações | RNTL + unitário | 1/2 | **Reprovado** |
| CT-040 | Respeito à antecedência configurada | Unitário + fake timers | 4/6 | **Reprovado** |
| CT-041 | Persistência das preferências de alerta | Integração Auth + Firestore | 1/2 | **Reprovado** |
| CT-052 | Notificação com app em segundo plano | Não executado | — | **Bloqueado** |
| CT-053 | Notificação com app fechado | Não executado | — | **Bloqueado** |
| CT-056 | Sincronizar alimento criado | Integração Firestore | 1/1 | Aprovado |
| CT-057 | Sincronizar alteração realizada | Integração Firestore | 1/1 | Aprovado |
| CT-058 | Perder conexão durante cadastro | RNTL com erro de rede simulado | 0/1 | **Reprovado** |
| CT-059 | Perder conexão durante edição | RNTL com erro de rede simulado | 0/1 | **Reprovado** |
| CT-060 | Carregar dados sem internet | RNTL com erro de rede simulado | 0/1 | **Reprovado** |

Principais observações da execução automatizada:

- **CT-029/CT-030:** status persistido no Firestore; o produto sai da aba Ativos e aparece na aba correspondente; o documento lido diretamente do emulador confere com o app.
- **CT-031:** `updateDoc` recebeu exatamente `{ status: "consumido" }`; não há dois estados simultâneos.
- **CT-032:** produto nasceu `ativo`, virou `descartado`, sem manter campos `ativo`/`consumido`.
- **CT-033/CT-034:** a aba Ativos mostra só o ativo; as abas Consumidos/Descartados mostram o respectivo status.
- **CT-035:** com fake timers, validade +2 dias gerou 1 alerta `warning` com `Vence em 2 dia(s)`.
- **CT-036/CT-037:** alimentos consumido/descartado não geram alerta.
- **CT-038:** o modal exibe "5 dias" e o Alert de sucesso, mas `userSettings.daysBeforeExpiration` continua 3.
- **CT-039:** após desativar, `notificationsService.generate` continua retornando 1 alerta.
- **CT-040:** validades de 5 e 4 dias geram alerta (deveriam não gerar); o serviço usa limite fixo de 7 dias.
- **CT-041:** os padrões (`notificationEnabled: true`, `daysBeforeExpiration: 3`) sobrevivem ao relogin, mas a alteração para 5 dias não persiste.
- **CT-052/CT-053:** código atual sem registro de push token nem agendamento via `expo-notifications` (ver seção 8).
- **CT-056/CT-057:** app e emulador conferem; sem duplicidade; a edição atualiza o mesmo documento.
- **CT-058/CT-059/CT-060:** erro de rede simulado (`code: "unavailable"`); o app não exibe mensagem de conexão e a rejeição não é tratada adequadamente.

### 4.5 Observações técnicas da execução

- Cada suíte usa um usuário próprio, com e-mail único por execução, e filtra/limpa os documentos por `userId` (isolamento entre suítes e integrantes).
- Os usuários criados no Auth Emulator não são removidos (não há Admin SDK no fluxo), mas não colidem entre execuções.
- Em CT-058/059/060 o Jest reporta, além da asserção principal, a rejeição `network unavailable`: é evidência do defeito de tratamento de erro do app, não problema do harness.
- Nenhum arquivo de implementação do app foi modificado.

## 5. Resultados manuais

Execução em dispositivo físico com Expo Go: **12 casos executados, 5 aprovados e 7 reprovados**. CT-052 e CT-053 não entram nessa contagem (seção 8).

| CT | Resultado manual | Síntese do que foi observado |
|---|---|---|
| CT-035 | Aprovado | Alimento ativo com validade próxima e alertas habilitados; o app apresentou corretamente o alerta de vencimento. |
| CT-036 | Aprovado | Alimento marcado como consumido; não foi gerado novo alerta para ele. |
| CT-037 | Aprovado | Alimento marcado como descartado; não foi gerado novo alerta para ele. |
| CT-038 | Reprovado | Antecedência alterada para 5 dias; ao sair e voltar às configurações, o valor retornou para 3 dias. |
| CT-039 | Reprovado | Alertas desativados; a configuração não foi mantida e foram gerados alertas mesmo com a opção desativada. |
| CT-040 | Reprovado | Antecedência padrão de 3 dias; alimento com validade em 5 dias gerou alerta fora da janela configurada. |
| CT-041 | Reprovado | Antecedência alterada para 5 dias; app fechado completamente e reaberto; o valor retornou para 3 dias. |
| CT-056 | Aprovado | Wi-Fi desligado; cadastro tentado offline; o alimento não apareceu imediatamente na lista, mas apareceu após a reconexão. Aprovado conforme o comportamento observado. |
| CT-057 | Aprovado | Wi-Fi desligado; alteração feita em alimento existente; após a reconexão, a alteração apareceu salva. Aprovado conforme o comportamento observado. |
| CT-058 | Reprovado | Wi-Fi desligado durante o cadastro; o modal fechou sem mensagem de erro; o alimento não apareceu imediatamente, mas apareceu após a reconexão. Reprovado pela ausência de feedback adequado e pelo fechamento do formulário diante da falha. |
| CT-059 | Reprovado | Quantidade de alimento existente alterada; Wi-Fi desligado; ao salvar, o formulário permaneceu aberto, sem mensagem de erro; após a reconexão, o formulário fechou e a quantidade foi atualizada. Reprovado pela ausência de feedback adequado e pelo comportamento durante a falha. |
| CT-060 | Reprovado (com ressalva) | Com o Wi-Fi desligado, a lista continuou aparecendo e não houve mensagem de erro; a tela de edição abriu, mas o formulário apresentou comportamento anormal e permaneceu aberto mesmo após a reconexão. Ver divergência na seção 9. |

Observações importantes:

- **CT-056/CT-057:** esses casos avaliaram a realização e a sincronização das operações após a reconexão. O comportamento observado foi considerado aprovado.
- **CT-058/CT-059:** esses casos avaliaram também o feedback apresentado ao usuário durante a operação offline. Apesar de os dados terem aparecido ou sido atualizados após a reconexão, os testes foram reprovados pela ausência de feedback adequado durante a desconexão.
- **CT-058:** o alimento **não foi perdido**; ele apareceu após a reconexão e foi confirmado sem duplicidade. O defeito é a ausência de feedback e o fechamento do modal durante a falha.
- **CT-059:** a alteração **foi concluída** após a reconexão e a quantidade permaneceu salva. O defeito é a ausência de feedback e o comportamento do formulário durante a falha.
- As descrições acima são as registradas pelo responsável pela execução. Os dados do aparelho, sistema, data e conta estão documentados na seção 3.2.

## 6. Tabela consolidada dos casos

| CT | Automatizado | Manual | Final / consolidado | Observações |
|---|---|---|---|---|
| CT-029 | Aprovado | Não previsto | **Aprovado** | Coberto apenas por automação |
| CT-030 | Aprovado | Não previsto | **Aprovado** | Coberto apenas por automação |
| CT-031 | Aprovado | Não previsto | **Aprovado** | Coberto apenas por automação |
| CT-032 | Aprovado | Não previsto | **Aprovado** | Coberto apenas por automação |
| CT-033 | Aprovado | Não previsto | **Aprovado** | Coberto apenas por automação |
| CT-034 | Aprovado | Não previsto | **Aprovado** | Coberto apenas por automação |
| CT-035 | Aprovado | Aprovado | **Aprovado** | Evidência manual disponível |
| CT-036 | Aprovado | Aprovado | **Aprovado** | Sem print manual |
| CT-037 | Aprovado | Aprovado | **Aprovado** | Sem print manual |
| CT-038 | Reprovado | Reprovado | **Reprovado** | BUG-P3-01; print manual disponível |
| CT-039 | Reprovado | Reprovado | **Reprovado** | BUG-P3-02; sem print manual |
| CT-040 | Reprovado | Reprovado | **Reprovado** | BUG-P3-03; print manual disponível |
| CT-041 | Reprovado | Reprovado | **Reprovado** | BUG-P3-01; sem print manual |
| CT-052 | Bloqueado | Não executado | **Bloqueado / não implementado** | Limitação de escopo e orçamento (push); não é defeito |
| CT-053 | Bloqueado | Não executado | **Bloqueado / não implementado** | Limitação de escopo e orçamento (push); não é defeito |
| CT-056 | Aprovado | Aprovado | **Aprovado** | Sincronização após reconexão; sem print manual |
| CT-057 | Aprovado | Aprovado | **Aprovado** | Alteração salva após reconexão; sem print manual |
| CT-058 | Reprovado | Reprovado | **Reprovado** | BUG-P3-04; alimento apareceu após reconexão |
| CT-059 | Reprovado | Reprovado | **Reprovado** | BUG-P3-05; alteração concluída após reconexão |
| CT-060 | Reprovado | Reprovado (ressalva) | **Reprovado** | BUG-P3-06; divergência entre automação e manual (seção 9) |

Resumo consolidado por caso: **11 aprovados, 7 reprovados e 2 bloqueados**.

As duas modalidades concordaram na classificação final dos casos executados manualmente. Entretanto, o CT-060 apresentou diferenças no comportamento observado: a lista vazia foi reproduzida na execução automatizada, mas não no teste manual. Os demais comportamentos estão detalhados nas seções 5 e 9.

## 7. Defeitos identificados (BUG-P3-01 a BUG-P3-06)

| ID | Caso(s) | Título | Severidade | Issue no GitHub | Confirmação |
|---|---|---|---|---|---|
| BUG-P3-01 | CT-038, CT-041 | Preferências de alerta não são persistidas | Alta | #5 | Automática e manual |
| BUG-P3-02 | CT-039 | Desativar alertas não impede sua geração | Alta | #6 | Automática e manual |
| BUG-P3-03 | CT-040 | Antecedência configurada não é respeitada | Alta | #7 | Automática e manual |
| BUG-P3-04 | CT-058 | Cadastro offline sem feedback adequado | Alta | #8 | Automática e manual |
| BUG-P3-05 | CT-059 | Edição offline sem feedback adequado | Alta | #9 | Automática e manual |
| BUG-P3-06 | CT-060 | Falha ao carregar alimentos é confundida com lista vazia | Alta | #10 | Automática; não reproduzido da mesma forma no manual |

As seis fichas de defeito estão preenchidas na [ficha de coleta](../fichas/ficha-coleta-pessoa3.docx). As respectivas issues foram criadas no GitHub, de #5 a #10. Nenhum defeito foi corrigido até o momento.

### 7.1 BUG-P3-01 — Preferências de alerta não são persistidas ao salvar

- **Número:** BUG-P3-01
- **Casos:** CT-038 e CT-041
- **Issue:** #5
- **Severidade:** Alta
- **Passos para reproduzir:** Perfil → Preferências de Alertas → selecionar 5 dias → Salvar → consultar `userSettings/{uid}` → sair/entrar ou fechar/abrir o app → reabrir as preferências.
- **Resultado esperado:** `userSettings.daysBeforeExpiration = 5` após salvar e após novo login/abertura.
- **Resultado obtido:** o valor permaneceu em 3 dias apesar da seleção de 5 dias. A alteração existiu apenas no estado local do `ProfileScreen`, que exibe o Alert de sucesso.
- **Impacto:** o usuário acredita que alterou a antecedência, mas o valor anterior continua sendo utilizado.
- **Evidência:** print manual CT-038 (`CT-038_preferencia-nao-persistida.png`, Figura 2) e evidência automatizada no relatório.

### 7.2 BUG-P3-02 — Alertas continuam ativos após a desativação

- **Número:** BUG-P3-02
- **Caso:** CT-039
- **Issue:** #6
- **Severidade:** Alta
- **Passos para reproduzir:** Perfil → Preferências de Alertas → desligar “Alertas Ativos” e salvar → gerar alertas para alimento ativo vencendo em 2 dias.
- **Resultado esperado:** nenhum alerta deve ser gerado com os alertas desativados.
- **Resultado obtido:** foi gerado 1 alerta “Vence em 2 dia(s)” (tipo `warning`), mesmo com alertas desativados. A configuração também não foi mantida.
- **Impacto:** o usuário continua recebendo alertas que acreditou ter desativado.
- **Evidência:** sem print manual; evidência automatizada no relatório.

### 7.3 BUG-P3-03 — Antecedência configurada não é respeitada

- **Número:** BUG-P3-03
- **Caso:** CT-040
- **Issue:** #7
- **Severidade:** Alta
- **Passos para reproduzir:** configurar 3 dias de antecedência → gerar alertas para alimentos ativos vencendo em 4 e 5 dias.
- **Resultado esperado:** nenhum alerta para validades de 4 e 5 dias.
- **Resultado obtido:** alertas gerados para alimentos vencendo em 4 e 5 dias, apesar da configuração de 3 dias (limite fixo de 7 dias no serviço).
- **Impacto:** alertas antecipados demais; a preferência do usuário não tem efeito.
- **Evidência:** print manual CT-040 (`CT-040_antecedencia-desrespeitada.png`, Figura 3) e evidência automatizada no relatório.

### 7.4 BUG-P3-04 — Cadastro offline não apresenta feedback adequado

- **Número:** BUG-P3-04
- **Caso:** CT-058
- **Issue:** #8
- **Severidade:** Alta
- **Passos para reproduzir:** abrir o cadastro de produto → preencher campos válidos → desligar o Wi-Fi → salvar (ou simular erro de rede).
- **Dados usados:** “Arroz CT058”, Laticínio, data 31/12/2026, quantidade 1, unidade Unidade.
- **Resultado esperado:** o aplicativo deve informar claramente quando não houver conexão e apresentar o estado da operação. Caso o cadastro fique pendente, deve informar que será sincronizado após a reconexão, sem gerar duplicidade.
- **Resultado obtido:** manualmente, o modal fechou sem apresentar mensagem de erro. O alimento apareceu após a reconexão e foi confirmado sem duplicidade. Na automação, a rejeição `network unavailable` ocorreu sem tratamento adequado.
- **Impacto:** o usuário não recebe informação adequada sobre o estado do cadastro durante a desconexão.
- **Evidência:** sem print manual; evidência automatizada no relatório.

### 7.5 BUG-P3-05 — Edição offline não apresenta feedback adequado

- **Número:** BUG-P3-05
- **Caso:** CT-059
- **Issue:** #9
- **Severidade:** Alta
- **Passos para reproduzir:** abrir um produto ativo → alterar a quantidade → desligar o Wi-Fi → salvar (ou simular erro de rede).
- **Dados usados:** produto “Arroz CT059”; alteração de quantidade.
- **Resultado esperado:** o aplicativo deve informar a ausência de conexão, apresentar o estado da edição e preservar os dados informados para que o usuário saiba se a operação foi concluída ou ficou pendente.
- **Resultado obtido:** manualmente, o formulário permaneceu aberto sem mensagem de erro durante a desconexão. Após a reconexão, a edição foi concluída e a quantidade permaneceu salva. Na automação, a rejeição `network unavailable` ocorreu sem tratamento adequado.
- **Impacto:** o usuário não recebe informação adequada sobre o estado da edição durante a desconexão.
- **Evidência:** sem print manual; evidência automatizada no relatório.

### 7.6 BUG-P3-06 — Falha ao carregar alimentos é confundida com lista vazia

- **Número:** BUG-P3-06
- **Caso:** CT-060
- **Issue:** #10
- **Severidade:** Alta
- **Passos para reproduzir:** abrir a `HomeScreen` com `getAll` rejeitando erro de rede (automatizado) → repetir com o Wi-Fi desligado no dispositivo (manual).
- **Dados usados:** `productsService.getAll` rejeitando com `network unavailable`; Wi-Fi desligado no manual.
- **Resultado esperado:** mensagem de indisponibilidade ou erro ao carregar.
- **Resultado obtido:** automatizado: a tela exibiu “Nenhum produto ativo” e a rejeição ocorreu sem tratamento adequado. Manual: a lista continuou visível, sem mensagem; o formulário de edição apresentou comportamento anormal e permaneceu aberto após a reconexão.
- **Impacto:** o usuário pode não ser avisado quando os dados não puderem ser carregados.
- **Evidência:** sem print manual; evidência automatizada no relatório.

Reprodução resumida:

- **BUG-P3-01:** Perfil → Preferências de Alertas → 5 dias → Salvar → consultar `userSettings/{uid}` (permanece 3) → sair/entrar ou fechar/abrir o app → reabrir (volta a 3).
- **BUG-P3-02:** desligar “Alertas Ativos” → Salvar → gerar alerta para alimento ativo vencendo em 2 dias (retorna 1 alerta).
- **BUG-P3-03:** configurar 3 dias → alimento vencendo em 4 ou 5 dias ainda gera alerta.
- **BUG-P3-04/05/06:** desligar o Wi-Fi (manual) ou simular `code: "unavailable"` (automatizado) em `create`/`update`/`getAll`; observar a ausência de mensagem e o estado da interface.

## 8. Limitação conhecida: notificações push (CT-052 e CT-053)

A equipe decidiu **não implementar notificações push** por causa do custo adicional da infraestrutura necessária. Como consequência:

- **CT-052** (notificação com o app em segundo plano) e **CT-053** (notificação com o app fechado) permanecem **bloqueados / não implementados**.
- Essa é uma **limitação conhecida de escopo e orçamento**, e **não um defeito** a ser corrigido. Não há BUG ou LAC associado a ela na contagem de defeitos.
- Os **alertas internos exibidos na interface** continuam sendo implementados e testados normalmente (CT-035 a CT-041) e **não devem ser confundidos com notificações push**.
- A inspeção do código não encontrou integração com `expo-notifications`, agendamento de notificações locais ou registro de tokens de push nas pastas `src/` e `app/`.

Caso a equipe decida implementar push no futuro, os procedimentos manuais previstos (aparelho físico, permissão de notificação, app em segundo plano/fechado, envio por ferramenta de push) deverão ser executados em CT-052 e CT-053.

## 9. Divergência do CT-060

O CT-060 apresentou comportamentos diferentes nas duas modalidades:

| Modalidade | Cenário | O que aconteceu |
|---|---|---|
| Automatizada | `productsService.getAll` rejeitando com erro de rede simulado | A tela exibiu a lista vazia (“Nenhum produto ativo”), como se não houvesse dados, em vez de informar a falha. |
| Manual | Wi-Fi desligado no dispositivo | Os alimentos continuaram visíveis na lista, sem mensagem de erro; a tela de edição abriu, mas o formulário ficou anormal e permaneceu aberto mesmo após a reconexão. |

Registros expressos:

- **A lista vazia não foi reproduzida manualmente.** Não se deve afirmar que o teste manual mostrou a lista vazia.
- A disponibilidade dos dados no teste manual pode estar relacionada a cache ou persistência offline, mas **isso não foi confirmado**.
- O problema do formulário de edição no teste manual **não deve ser associado automaticamente** ao defeito de carregamento identificado pelo teste automatizado; trata-se de comportamento adicional ainda não investigado.
- Classificação do BUG-P3-06: **confirmado automaticamente, mas não reproduzido da mesma forma no teste manual**.

## 10. Evidências manuais

Foram disponibilizados 3 prints reais dos testes manuais em dispositivo físico, todos em [`docs/testes/evidencias/pessoa3/manuais/`](../evidencias/pessoa3/manuais/):

| CT | Arquivo | Conteúdo |
|---|---|---|
| CT-035 | [`CT-035_alerta-gerado.png`](../evidencias/pessoa3/manuais/CT-035_alerta-gerado.png) | Tela do app com o alerta de vencimento gerado para alimento ativo |
| CT-038 | [`CT-038_preferencia-nao-persistida.png`](../evidencias/pessoa3/manuais/CT-038_preferencia-nao-persistida.png) | Preferências de alerta após a alteração não persistida |
| CT-040 | [`CT-040_antecedencia-desrespeitada.png`](../evidencias/pessoa3/manuais/CT-040_antecedencia-desrespeitada.png) | Alerta exibido para validade fora da janela configurada |

![CT-035 - alerta gerado](../evidencias/pessoa3/manuais/CT-035_alerta-gerado.png)

*Figura 1 — CT-035: alerta gerado (print manual).*

![CT-038 - preferência não persistida](../evidencias/pessoa3/manuais/CT-038_preferencia-nao-persistida.png)

*Figura 2 — CT-038: preferência não persistida (print manual).*

![CT-040 - antecedência desrespeitada](../evidencias/pessoa3/manuais/CT-040_antecedencia-desrespeitada.png)

*Figura 3 — CT-040: antecedência configurada desrespeitada (print manual).*

**Somente esses três casos possuem prints manuais.** CT-036, CT-037, CT-039, CT-041, CT-056, CT-057, CT-058, CT-059 e CT-060 foram executados manualmente (conforme seção 5), mas não têm imagem disponível. CT-029 a CT-034 não têm etapa manual prevista.

As imagens oficiais são mantidas exclusivamente em `docs/testes/evidencias/pessoa3/manuais/` (preservadas, sem cópias duplicadas).

## 11. Capturas de tela do terminal

Foram produzidas **4 capturas PNG reais** de um terminal real (gnome-terminal em sessão gráfica X11), exibindo as saídas verdadeiras do Jest nesta máquina em 08/12/2026. Nenhuma imagem foi montada ou simulada: cada captura corresponde a uma execução real, e o texto exibido em cada uma foi registrado ao lado do PNG.

| Arquivo | Conteúdo |
|---|---|
| [`jest-resumo-geral.png`](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-resumo-geral.png) | Suíte completa: `Test Suites: 7 failed, 11 passed, 18 total` / `Tests: 8 failed, 20 passed, 28 total` + comando executado |
| [`jest-testes-falhos-alertas.png`](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-testes-falhos-alertas.png) | Falha do CT-038 com nome do teste, `Expected: 5` / `Received: 3` e quadro de código |
| [`jest-testes-falhos-sincronizacao.png`](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-testes-falhos-sincronizacao.png) | Falha do CT-058 com a mensagem `Unable to find an element with text: /sem conex[ãa]|.../` e início da árvore de componentes |
| [`jest-testes-aprovados.png`](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-testes-aprovados.png) | Suítes aprovadas: `Test Suites: 11 passed` / `Tests: 13 passed` |

![Resumo geral do Jest](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-resumo-geral.png)

*Figura 4 — Resumo geral da execução completa (captura real do terminal).*

![Detalhes das falhas de alertas](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-testes-falhos-alertas.png)

*Figura 5 — Detalhes da falha do CT-038 (captura real do terminal).*

![Detalhes da falha de sincronização](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-testes-falhos-sincronizacao.png)

*Figura 6 — Detalhes da falha do CT-058 (captura real do terminal; saída limitada às primeiras linhas para caber na tela).*

![Testes aprovados](../evidencias/pessoa3/automatizadas/terminal/capturas/jest-testes-aprovados.png)

*Figura 7 — Suítes e testes aprovados (captura real do terminal).*

Textos complementares (não substituem os PNGs): os arquivos `.txt` com o conteúdo exibido em cada captura estão em [`automatizadas/terminal/textos/`](../evidencias/pessoa3/automatizadas/terminal/textos/); a saída completa do CT-058 e a execução verbosa completa estão em [`automatizadas/terminal/logs/`](../evidencias/pessoa3/automatizadas/terminal/logs/).

## 12. Conclusão da execução

Foram atribuídos **20 casos**. Na **execução automatizada original**, 11 foram aprovados, 7 reprovados e 2 bloqueados (28 testes Jest: 20 aprovados e 8 reprovados). Nos **testes manuais em dispositivo físico**, dos 12 casos executados, 5 foram aprovados e 7 reprovados. O consolidado por caso permanece **11 aprovados, 7 reprovados e 2 bloqueados**.

Foram identificados **seis defeitos** (BUG-P3-01 a BUG-P3-06), todos registrados como severidade Alta: três relacionados a alertas e preferências e três relacionados a falhas de conexão. Cinco foram confirmados nas duas modalidades; o BUG-P3-06 foi confirmado apenas automaticamente. **Nenhum defeito foi corrigido.**

As issues correspondentes foram abertas no GitHub:

- BUG-P3-01: #5
- BUG-P3-02: #6
- BUG-P3-03: #7
- BUG-P3-04: #8
- BUG-P3-05: #9
- BUG-P3-06: #10

CT-052 e CT-053 permanecem bloqueados por uma **decisão de escopo e orçamento** (notificações push não implementadas), que é uma limitação conhecida e não um defeito. Os alertas internos do app continuam cobertos normalmente.

Ressalvas: apenas CT-035, CT-038 e CT-040 possuem prints manuais; os demais resultados manuais estão registrados em texto, sem imagem. As capturas de terminal documentam a execução automatizada de 08/12/2026.

Os retestes dos seis defeitos permanecem pendentes, pois nenhuma correção foi realizada até o momento.
