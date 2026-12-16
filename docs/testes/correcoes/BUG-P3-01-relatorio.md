# Relatório de Correção — BUG-P3-01

## 1. Identificação
- ID: BUG-P3-01
- Título: Preferências de alerta não são persistidas ao salvar
- Status: Correção implementada e validada por testes automatizados; aguardando validação manual final da correção complementar do indicador da Home
- Data da implementação: 16/12/2026

## 2. Descrição do defeito

Ao abrir "Perfil → Preferências de Alertas", alterar a antecedência para 5 dias e salvar, o aplicativo exibia o Alert de sucesso, mas o documento `userSettings/{uid}` continuava com `daysBeforeExpiration: 3`. Ao fechar e reabrir a tela — ou ao sair e entrar novamente na conta — a opção voltava a exibir 3 dias.

Além disso, a geração dos alertas não utilizava a antecedência configurada: o serviço usava um limite fixo de 7 dias. Assim, os três critérios de aceite não eram atendidos: a preferência não era salva, não era recuperada ao reabrir a tela e não era respeitada na geração dos alertas.

Após a primeira correção e da validação manual inicial ter dado resultado satisfatório, foi relatado um defeito complementar no indicador de alertas: ao alterar a antecedência de 5 para 3 dias, a Home continuava exibindo o badge `1` mesmo com a tela de notificações vazia; ao abrir a aba "Dicas" o badge sumia, mas reaparecia ao voltar para a Home. Esse comportamento também faz parte da correção do BUG-P3-01 e está documentado nas seções seguintes.

## 3. Investigação realizada

Foram analisados o fluxo completo de preferências de alertas e a geração de notificações:

- `app/profile.tsx` — tela de perfil e estado das preferências de alerta.
- `src/components/profile/NotificationSettingsModal.tsx` — modal de configuração, seleção de dias e botão "Salvar".
- `src/components/profile/DaysBeforeModal.tsx` — opções de antecedência (`1, 3, 5, 7, 10, 15`) e valor padrão da interface (`3`).
- `src/services/authService.ts` — criação inicial de `users/{uid}` e `userSettings/{uid}` no cadastro.
- `src/services/notificationsService.ts` — regra de geração dos alertas.
- `app/notifications.tsx`, `app/(tabs)/home.tsx` e `app/(tabs)/tips.tsx` — telas que consomem a geração dos alertas e exibem o badge.
- `src/types/notification.ts` e `src/types/user.ts` — tipos existentes.
- `src/contexts/AuthContext.tsx` e `src/firebase/config.ts` — identificação do usuário autenticado e conexão com o Firestore.
- `firestore.rules` — regras de acesso a `userSettings/{userId}`.
- `tests/p3-status-alertas-sincronizacao/alertas/CT-038-alterar-antecedencia.test.tsx`, `CT-039-desativar-notificacoes.test.tsx`, `CT-040-respeitar-antecedencia.test.ts`, `CT-041-persistencia-preferencias.test.tsx` e `helpers.ts`.
- `docs/testes/resultados/p3-resultados.md` — histórico dos casos CT-038 e CT-041 e dos defeitos relacionados.

Fluxo investigado:

1. O cadastro criava `userSettings/{uid}` com `userId`, `notificationEnabled: true` e `daysBeforeExpiration: 3`, porém a gravação era disparada sem `await` dentro de `createUserDocumentsInBackground`.
2. A tela de perfil mantinha `notificationSettings` apenas em `useState`, com valores padrão locais (`alertsEnabled: true`, `daysBefore: 3`, `silentMode: false`).
3. `handleSaveNotificationSettings` apenas chamava `setNotificationSettings(data)` e exibia o Alert de sucesso. Não existia leitura nem gravação de `userSettings/{uid}` no fluxo da tela.
4. `notificationSettingsService` não existia: não havia serviço responsável por ler/salvar as preferências no Firestore.
5. `notificationsService.generate` recebia apenas a lista de produtos e usava o limite fixo `diffDays <= 7`, sem considerar a antecedência nem a configuração de alertas.
6. As telas `HomeScreen` e `NotificationsScreen` chamavam `generate(products)` sem carregar preferências persistidas. A `TipsScreen` também gerava alertas sem as preferências persistidas e a `HomeScreen` só recarregava os produtos na montagem, não ao retomar o foco.

## 4. Causa raiz

A causa raiz do BUG-P3-01 é a ausência de integração entre a tela de preferências e o Firestore:

- `ProfileScreen` nunca lia `userSettings/{uid}` ao ser montada e nunca gravava alterações no documento. O estado inicial era sempre o valor local padrão de 3 dias, e o salvamento atualizava somente o estado React da tela, exibindo sucesso sem confirmação do Firestore.
- Como não havia leitura da preferência persistida, fechar/reabrir a tela, reiniciar o aplicativo ou sair/entrar novamente sempre inicializava o estado local com 3 dias.
- `notificationsService.generate` ignorava completamente a preferência do usuário e usava um limite fixo de 7 dias; as telas que geram alertas também não carregavam a configuração persistida.
- Adicionalmente, a criação inicial de `userSettings/{uid}` no cadastro não era aguardada (`createUserDocumentsInBackground` era chamada sem `await`), abrindo uma condição de corrida em que a gravação padrão de 3 dias poderia ocorrer depois de uma alteração do usuário.
- No defeito complementar do badge, a `HomeScreen` calculava `notificationCount` apenas na montagem e depois de operações de produto, permanecendo montada enquanto o usuário navegava para o Perfil. Ao voltar para a Home, o contador antigo (calculado com 5 dias) continuava na tela. A `TipsScreen`, ao receber foco, recalculava os alertas com a configuração padrão de 3 dias, fazendo o badge sumir; ao retornar à Home ainda montada, o valor antigo reaparecia.

As regras de segurança do Firestore não foram a causa: `userSettings/{userId}` permite leitura e escrita ao próprio usuário autenticado (`isOwner(userId)`). O caminho de persistência e leitura agora é o mesmo (`userSettings/{uid}`), usando o UID de `auth.currentUser`.

## 5. Solução implementada

1. **Tipo e constantes de preferências**
   - Criado `NotificationSettings` em `src/types/notification.ts`.
   - Centralizados `DEFAULT_NOTIFICATION_SETTINGS` (`alertsEnabled: true`, `daysBefore: 3`, `silentMode: false`) e `ALERT_DAYS_BEFORE_OPTIONS` (`[1, 3, 5, 7, 10, 15]`), reutilizados pela interface, pelo modal de dias e pelo serviço de geração.

2. **Serviço de persistência**
   - Criado `src/services/notificationSettingsService.ts` seguindo o padrão dos demais serviços do projeto.
   - `getSettings()` obtém o UID de `auth.currentUser`, lê `userSettings/{uid}` e retorna os dados persistidos; quando o documento não existe, retorna os valores padrão sem erro.
   - `saveSettings()` valida/normaliza os valores e grava com `setDoc(..., { merge: true })` no documento `userSettings/{uid}` usando `userId`, `notificationEnabled`, `daysBeforeExpiration` e `silentMode`, aguardando a confirmação do Firestore.
   - Campos ausentes/inválidos no documento usam o padrão de forma defensiva.
   - `getSettingsOrDefault()` é usado apenas pelas telas de geração de alertas, com fallback explícito para o padrão quando a leitura não está disponível; erros diferentes de usuário não autenticado são registrados com `console.error`.

3. **Recuperação e interface**
   - `ProfileScreen` passou a carregar as preferências ao montar (`useEffect` dependente de `user?.uid`) e a aguardar a gravação antes de exibir sucesso.
   - Em caso de erro de gravação, exibe Alert de "Erro", não fecha o modal e não apresenta sucesso; em caso de erro de leitura, exibe a mensagem "Não foi possível carregar as preferências de alertas." no modal, sem confirmar uma preferência como persistida.
   - O modal usa estado de carregamento/salvamento, desabilita o botão durante o salvamento e impede múltiplos envios simultâneos; só fecha após confirmação da gravação.
   - Foi tratada a condição de corrida entre a leitura assíncrona e a edição do usuário: a revisão da configuração impede que uma leitura antiga sobrescreva um salvamento recente, e o modal não descarta uma edição local quando a leitura termina durante a edição.

4. **Geração dos alertas**
   - `notificationsService.generate(products, settings)` agora recebe as preferências (opcionalmente; sem parâmetro mantém o padrão de 3 dias) e usa `settings.daysBefore` no limite de antecedência em vez do valor fixo de 7.
   - Quando `settings.alertsEnabled` é `false`, nenhum alerta é gerado; as regras existentes de vencido/hoje/próximo e o filtro de status `ativo` foram preservados.
   - `HomeScreen` e `NotificationsScreen` carregam as preferências persistidas e passam-nas para `generate`, garantindo que a configuração salva influencie os alertas exibidos.

5. **Cadastro**
   - `authService.register` agora aguarda `createUserDocumentsInBackground(...)`, evitando corrida entre a criação padrão de `userSettings` e um salvamento posterior.

6. **Correção complementar do badge na Home**
   - Criado o hook `src/hooks/use-screen-focus.ts` (`useScreenFocusEffect`), baseado em `useFocusEffect` do `expo-router`, com fallback para `useEffect` em testes de componente cujos mocks não exportam `useFocusEffect`.
   - A `HomeScreen` passou a recarregar produtos e preferências sempre que a tela recebe foco, recalculando o contador de alertas ao voltar do Perfil ou de outra aba.
   - A `TipsScreen` passou a carregar as preferências persistidas antes de gerar os alertas, mantendo o badge consistente entre as abas.
   - Foi adicionado teste de regressão de componente simulando a alteração de 5 para 3 dias e o retorno de foco à Home, verificando que o badge `1` deixa de ser exibido.

## 6. Arquivos modificados

- `src/types/notification.ts` — adiciona `NotificationSettings`, `DEFAULT_NOTIFICATION_SETTINGS` e `ALERT_DAYS_BEFORE_OPTIONS`.
- `src/services/notificationSettingsService.ts` — novo serviço de leitura/gravação das preferências em `userSettings/{uid}`.
- `app/profile.tsx` — carrega as preferências persistidas, salva de forma assíncrona com tratamento de erro/loading e evita sobrescrita por leitura antiga.
- `src/components/profile/NotificationSettingsModal.tsx` — tipagem compartilhada, salvamento assíncrono com bloqueio de múltiplos cliques, exibição de loading/erro e proteção contra sobrescrita de edição local durante carregamento.
- `src/components/profile/DaysBeforeModal.tsx` — reutiliza as opções centralizadas de antecedência.
- `src/services/notificationsService.ts` — usa a antecedência e o estado de ativação das preferências na geração dos alertas, mantendo o padrão de 3 dias quando não informadas.
- `app/notifications.tsx` — carrega as preferências persistidas antes de gerar os alertas.
- `app/(tabs)/home.tsx` — carrega as preferências persistidas para calcular o contador de alertas e recarrega os dados ao receber foco.
- `app/(tabs)/tips.tsx` — carrega as preferências persistidas antes de gerar os alertas exibidos na aba Dicas.
- `src/hooks/use-screen-focus.ts` — novo hook de efeito ao receber foco com fallback seguro para mocks de teste.
- `src/services/authService.ts` — aguarda a criação dos documentos iniciais do usuário.
- `tests/p3-status-alertas-sincronizacao/alertas/BUG-P3-01-geracao-alertas.test.ts` — testes unitários da geração com antecedência de 5 dias, padrão de 3 dias e alertas desativados.
- `tests/p3-status-alertas-sincronizacao/alertas/BUG-P3-01-preferencias-persistencia.test.tsx` — testes de integração Firestore/RNTL dos cenários de salvar, recuperar, reabrir, padrão, falha de gravação/leitura, alteração de 3 para 5 dias e geração na tela de notificações.
- `tests/p3-status-alertas-sincronizacao/alertas/BUG-P3-01-badge-home.component.test.tsx` — teste de regressão do badge da Home ao voltar o foco após alterar a antecedência de 5 para 3 dias.
- `docs/testes/correcoes/BUG-P3-01-relatorio.md` — este relatório.

## 7. Testes realizados

### 7.1 Execução inicial antes da alteração

Com o Firebase Emulator Suite local (`demo-ecomida`, Auth 9099 e Firestore 8080):

```text
npx jest tests/p3-status-alertas-sincronizacao --runInBand --verbose
Test Suites: 7 failed, 11 passed, 18 total
Tests:       8 failed, 20 passed, 28 total
```

Falhas iniciais: CT-038 (1 teste), CT-039 (1 teste), CT-040 (2 testes), CT-041 (1 teste), CT-058, CT-059 e CT-060 (1 cada). As falhas de CT-058/059/060, CT-039 e CT-040/CT-038/CT-041 correspondiam aos defeitos já documentados no relatório da Pessoa 3.

Também foram verificados `npx tsc --noEmit` (sem erros) e `npm run lint`; o lint apresenta apenas o aviso preexistente de `handleRemovePhoto` não utilizado em `app/profile.tsx` (variável já existente no código original, não relacionada a esta correção).

### 7.2 Testes novos e casos relacionados após a implementação

```text
npx jest tests/p3-status-alertas-sincronizacao/alertas/BUG-P3-01-geracao-alertas.test.ts \
  tests/p3-status-alertas-sincronizacao/alertas/BUG-P3-01-preferencias-persistencia.test.tsx \
  tests/p3-status-alertas-sincronizacao/alertas/BUG-P3-01-badge-home.component.test.tsx \
  --runInBand --verbose
Test Suites: 3 passed, 3 total
Tests:       12 passed, 12 total
```

Cenários cobertos pelos testes novos:

1. Salvar 5 dias e conferir `userSettings/{uid}` no Firestore — aprovado.
2. Recuperar preferência previamente salva de 5 dias ao abrir a tela — aprovado.
3. Persistência após fechar/reabrir o fluxo da tela — aprovado.
4. Usuário sem documento de configuração usa o padrão de 3 dias — aprovado.
5. Falha simulada na gravação: Alert de erro, sem Alert de sucesso e sem sobrescrever o documento — aprovado.
6. Falha simulada na leitura: mensagem de erro exibida, sem confirmação de preferência persistida — aprovado.
7. Geração com antecedência de 5 dias: limites 6/5/4/1/0/-1 dias, classificação e status — aprovado.
8. Alteração de 3 para 5 dias: documento atualizado e geração usando o novo valor — aprovado.
9. Tela de notificações gerando alertas conforme a antecedência persistida (4 dias alerta com 5 dias e não alerta com 3) — aprovado.
10. Badge da Home: alimento vencendo em 4 dias exibe `1` com antecedência de 5 dias; ao alterar para 3 dias e retomar o foco da Home, o badge é removido — aprovado.

### 7.3 Suíte da Pessoa 3 após a implementação

```text
npx jest tests/p3-status-alertas-sincronizacao --runInBand
Test Suites: 4 failed, 17 passed, 21 total
Tests:       4 failed, 36 passed, 40 total
```

Resultado dos casos relacionados:

- CT-038: 2/2 aprovados (antes: 1/2).
- CT-040: 6/6 aprovados (antes: 4/6).
- CT-041: 2/2 aprovados (antes: 1/2).
- CT-039: 1/2 — o segundo teste continua reprovado (BUG-P3-02, fora do escopo deste defeito).
- CT-058/CT-059/CT-060: continuam reprovados como antes (BUG-P3-04/05/06, fora do escopo).

### 7.4 Suíte geral após a implementação

```text
npx jest --runInBand
Test Suites: 8 failed, 22 passed, 30 total
Tests:       12 failed, 66 passed, 78 total
```

As 12 falhas são as falhas preexistentes documentadas: 4 na suíte P3 (CT-039, CT-058, CT-059, CT-060), 6 na P2 (CT-015, CT-016, CT-017, CT-018, CT-025, CT-026) e 2 na P1 (CT-001 e CT-010). Nenhum teste que passava antes passou a falhar.

### 7.5 Verificações estáticas

```text
npx tsc --noEmit
# sem erros

npm run lint
# 0 erros; 1 warning preexistente: handleRemovePhoto não utilizado em app/profile.tsx
```

## 8. Comparação dos resultados

| Escopo | Antes | Depois |
|---|---|---|
| Suíte P3 — suítes | 7 falhas, 11 aprovadas (18) | 4 falhas, 17 aprovadas (21, incluindo 3 arquivos novos) |
| Suíte P3 — testes | 8 falhas, 20 aprovados (28) | 4 falhas, 36 aprovados (40, incluindo 12 testes novos) |
| CT-038 | 1/2 (reprovado) | 2/2 (aprovado) |
| CT-040 | 4/6 (reprovado) | 6/6 (aprovado) |
| CT-041 | 1/2 (reprovado) | 2/2 (aprovado) |
| Suíte geral | 66 testes; falhas preexistentes P3/P2/P1 documentadas | 78 testes, 66 aprovados, 12 falhas preexistentes (4 P3 + 6 P2 + 2 P1) |
| TypeScript | sem erros | sem erros |
| ESLint | 0 erros, 1 aviso preexistente | 0 erros, 1 aviso preexistente |

Observação sobre CT-039: o primeiro teste (persistência visual do switch) continua aprovado; o segundo continua reprovado como antes, pois pertence ao BUG-P3-02 e o teste chama `notificationsService.generate([alimento])` sem passar a configuração persistida, usando um contexto de autenticação simulado sem sessão Firebase. A geração com `alertsEnabled: false` funciona quando as preferências são carregadas pelo fluxo real do aplicativo, mas o caso não faz parte do escopo de correção do BUG-P3-01 e não foi usado como critério de conclusão.

## 9. Critérios de aceite

| Critério | Status | Evidência |
|---|---|---|
| A preferência selecionada deve ser salva corretamente | Comprovado por teste automatizado | Testes de salvar 5 dias e gravação em `userSettings/{uid}` com `daysBeforeExpiration: 5`, além de CT-038 e CT-041 |
| Ao reabrir a tela, o valor salvo deve permanecer | Comprovado por teste automatizado | Testes de recuperação, fechamento/reabertura do fluxo, CT-038 (reabrir tela) e CT-041 (sair/entrar) |
| A configuração deve ser respeitada na geração dos alertas | Comprovado por teste automatizado | Teste unitário de limites com 5 dias, teste de alteração 3→5 com geração e teste da tela de notificações com preferência persistida |
| O indicador de alertas da Home deve refletir a preferência atual ao retomar o foco | Comprovado por teste automatizado | Teste de regressão do badge da Home removendo o contador após alterar de 5 para 3 dias, além das telas Home e Dicas usando as preferências persistidas |

## 10. Limitações e pendências

- Validação manual final da correção complementar no aparelho/ambiente do usuário permanece pendente; nenhum commit foi realizado.
- CT-052 e CT-053 continuam bloqueados por não implementação de notificações push (limitação conhecida de escopo/budget, não defeito).
- Falhas preexistentes de P1 (BUG-P1-01/03), P2 (casos de validação de data/quantidade) e P3 (BUG-P3-02/04/05/06) permanecem; não foram corrigidas por estarem fora do escopo do BUG-P3-01.
- O teste automatizado CT-039 continua com 1 falha pelo motivo descrito na seção 8; deve ser tratado junto ao BUG-P3-02.
- A execução automatizada depende do Firebase Emulator Suite local (`demo-ecomida`), já configurado no projeto; não foi acessado nenhum ambiente de produção.
- `npm run lint` mantém 1 aviso preexistente (`handleRemovePhoto` não utilizado) em `app/profile.tsx`.

## 11. Procedimento de validação manual

Pré-requisito: usar conta de teste e, preferencialmente, o Firebase Emulator Suite local configurado no projeto (não usar dados reais de produção).

1. Iniciar o app e fazer login com a conta de teste.
2. Abrir "Perfil" e tocar em "Preferências de Alertas".
3. Confirmar que a opção inicial exibe `3 dias` (ou o valor previamente salvo para a conta).
4. Tocar em `3 dias`, selecionar `5 dias` e tocar em "Salvar".
5. Confirmar que aparece o Alert "Sucesso — Preferências de alertas atualizadas!".
6. Conferir no Firestore Emulator, no documento `userSettings/{uid}`, os campos `daysBeforeExpiration: 5` e `notificationEnabled: true`.
7. Fechar o modal de preferências e abrir novamente pelo Perfil; confirmar que continua exibindo `5 dias`.
8. Fechar completamente o aplicativo e abri-lo novamente (ou sair e entrar na conta).
9. Abrir "Perfil → Preferências de Alertas" e confirmar que continua exibindo `5 dias`.
10. Cadastrar ou manter um alimento ativo vencendo em 4 dias e outro em 6 dias. Abrir a tela de notificações e/ou observar o contador de alertas na Home: com 5 dias, o alimento de 4 dias deve gerar alerta e o de 6 dias não deve gerar alerta.
11. Alterar novamente a preferência para `3 dias`, salvar e confirmar no Firestore `daysBeforeExpiration: 3`.
12. Reabrir a tela e confirmar `3 dias`; verificar que o alimento vencendo em 4 dias deixa de gerar alerta (e o de 6 dias também), permanecendo apenas os alertas dentro da janela de 3 dias.
13. Voltar para a Home e confirmar que o badge do sino não exibe mais `1` (com o alimento de 4 dias ainda sem alerta) e que a tela de notificações continua vazia.
14. Abrir a aba "Dicas" e retornar para a Home; confirmar que o badge permanece ausente em ambas as abas, sem reaparecer ao voltar para a Home.

## 12. Conclusão

A causa raiz foi corrigida: as preferências de alerta agora são lidas e gravadas em `userSettings/{uid}` com o UID do usuário autenticado, a interface reflete o valor persistido após reabertura, falhas de leitura/gravação são tratadas sem confirmar sucesso indevido e a geração dos alertas utiliza a antecedência configurada. A correção complementar também mantém o badge da Home sincronizado ao retomar o foco e alinha a aba Dicas às preferências persistidas. Os testes automatizados novos e os casos CT-038, CT-040 e CT-041 foram aprovados. A correção não está declarada como definitivamente aprovada até a execução e aprovação dos testes manuais finais pelo responsável; nenhum commit foi realizado.
