# Resultados de teste — Pessoa 1 (autenticação, dicas e segurança)

- **Data:** 08/12/2026
- **Branch:** test/p1-autenticacao-dicas-seguranca
- **Ambiente manual:** iPhone 16e (iOS 27.2.1) com Expo Go e Samsung A16 (Android 16); Firebase Emulator Suite
- **Ambiente automatizado:** Jest + React Native Testing Library, Firebase simulado

## Resumo (20 casos)

15 aprovados, 3 reprovados e 2 bloqueados.

| CT | Manual | Automatizado | Resultado obtido |
|----|--------|--------------|------------------|
| CT-001 | Falhou | Falhou | Usuário acessa o app, mas não há mensagem de sucesso (BUG-P1-01) |
| CT-002 | Passou | Passou | Cadastro não é concluído; o app pede o nome |
| CT-003 | Passou | Passou | Cadastro não é concluído; mensagem de e-mail inválido |
| CT-004 | Passou | Passou | Cadastro não é concluído; informa que o e-mail já está cadastrado |
| CT-005 | Passou | Passou | Usuário autenticado com sucesso |
| CT-006 | Passou | Passou | Acesso negado; informa senha incorreta (OBS-01) |
| CT-007 | Passou | Passou | Acesso negado; informa usuário não encontrado (OBS-01) |
| CT-008 | Falhou | Não automatizado | Tela "Meus produtos" abre sem solicitar login (BUG-P1-02) |
| CT-009 | Passou | Passou | Lista de dicas exibida corretamente |
| CT-010 | Falhou | Falhou | Dica é favoritada, mas aparece como favorita para outro usuário (BUG-P1-03) |
| CT-011 | Passou | Passou | Dica desfavoritada sai da lista de favoritos |
| CT-012 | Passou | Passou | Favorito permanece após nova sessão (OBS-03) |
| CT-042 | Passou | Não automatizado | Funcionalidades operando em Samsung A16, Android 16 (OBS-04) |
| CT-043 | Passou | Não automatizado | Fluxos funcionais operando no iPhone (OBS-04, OBS-05) |
| CT-044 | Passou | Não automatizado | Média de 0,89 s e máximo de 1,27 s (limite: 2 s) (OBS-06) |
| CT-048 | Passou | Não automatizado | Usuário permanece autenticado ao reabrir o app |
| CT-049 | Bloqueado | Não automatizado | Sem build de desenvolvimento para inspecionar o armazenamento (OBS-09) |
| CT-050 | Bloqueado | Não automatizado | Sem ambiente real de teste e proxy para inspecionar HTTPS (OBS-07) |
| CT-051 | Não executado | Passou | Usuário A não lê, lista, altera nem exclui dados de B (OBS-10) |
| CT-054 | Passou | Não automatizado | Responsividade correta em iPhone SE, iPhone 16 e iPad mini (OBS-08) |

## Defeitos

### BUG-P1-01 — Cadastro sem confirmação de sucesso

- **Caso:** CT-001 (RF01)
- **Passos:** cadastrar um usuário com dados válidos.
- **Esperado:** conta criada e mensagem informando o sucesso.
- **Obtido:** o app abre a tela principal sem nenhuma mensagem.
- **Status:** aberto

### BUG-P1-02 — Tela protegida acessível sem autenticação

- **Caso:** CT-008 (RN03)
- **Passos:** sair da conta e abrir o link `exp://SEU-IP:8081/--/home`.
- **Esperado:** bloquear o acesso e solicitar login.
- **Obtido:** a tela "Meus produtos" abre sem autenticação.
- **Status:** aberto

### BUG-P1-03 — Favoritos compartilhados entre contas

- **Caso:** CT-010 (RF04 / RN07)
- **Passos:** favoritar uma dica com `maria.teste2@exemplo.com`, sair e entrar com `teste@exemplo.com`.
- **Esperado:** o favorito fica associado apenas à conta que o marcou.
- **Obtido:** o segundo usuário vê a dica como favorita sem tê-la marcado.
- **Causa provável:** `favoritesService` usa uma única chave no AsyncStorage para todas as contas.
- **Status:** aberto

## Observações

- **OBS-01:** as mensagens de CT-006 e CT-007 revelam se um e-mail está cadastrado. Isso foi observado no emulador; o Firebase de produção pode devolver um erro genérico. Avaliar uma mensagem única, como "E-mail ou senha inválidos".
- **OBS-02:** a tela de cadastro exige "Confirmar senha", campo ausente nos casos CT-001 a CT-004.
- **OBS-03:** o CT-012 foi verificado no mesmo aparelho. Pelo código, o favorito é salvo apenas localmente e não deve acompanhar a conta em outro aparelho.
- **OBS-04:** CT-043 executado no Expo Go; confirmar se o CT-042 também foi.
- **OBS-05:** o CT-043 cita iOS 15 ou superior, mas o Expo SDK 58 exige iOS 16.4 ou superior. Revisar o requisito.
- **OBS-06:** tempos do CT-044: 1,27 s; 1,00 s; 1,00 s; 0,62 s; 0,55 s. Medidos com o emulador local, portanto não representam o ambiente real.
- **OBS-07:** CT-050 bloqueado porque os testes usaram o Firebase Emulator Suite, que se comunica por HTTP local, e não havia Firebase real de teste nem proxy (Proxyman ou Charles) configurado. Não é um defeito.
- **OBS-08:** CT-054 verificado com os perfis de tela iPhone SE, iPhone 16 e iPad mini (simulação, não aparelhos físicos).
- **OBS-09:** CT-049 bloqueado; não é um defeito confirmado. A análise do código indica risco: no celular, a autenticação persiste em AsyncStorage, que não criptografa os dados.
- **OBS-10:** CT-051 executado no emulador (5 verificações aprovadas) com o `firestore.rules` do repositório. As regras publicadas em produção não foram verificadas.

## Evidências

Pasta: `docs/testes/evidencias/pessoa1/`