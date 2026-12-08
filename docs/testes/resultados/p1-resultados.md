# Resultados de teste — Pessoa 1 (autenticação, dicas e segurança)

- **Data:** 08/12/2026
- **Branch:** test/p1-autenticacao-dicas-seguranca
- **Ambiente manual:** iPhone (iOS: _preencher_), Expo Go, Firebase Emulator Suite
- **Ambiente automatizado:** Jest + React Native Testing Library, Firebase simulado

## Resumo (CT-001 a CT-012)

9 aprovados e 3 reprovados nos testes manuais.

| CT | Manual | Automatizado | Resultado obtido |
|----|--------|--------------|------------------|
| CT-001 | Falhou | Falhou | Usuário acessa o app, mas não há mensagem de sucesso (BUG-P1-01) |
| CT-002 | Passou | Passou | Cadastro não é concluído; o app pede o nome |
| CT-003 | Passou | Passou | Cadastro não é concluído; mensagem de e-mail inválido |
| CT-004 | Passou | Passou | Cadastro não é concluído; informa que o e-mail já está cadastrado |
| CT-005 | Passou | Pendente | Usuário autenticado com sucesso |
| CT-006 | Passou | Pendente | Acesso negado; informa senha incorreta (OBS-01) |
| CT-007 | Passou | Pendente | Acesso negado; informa usuário não encontrado (OBS-01) |
| CT-008 | Falhou | Não automatizado | Tela "Meus produtos" abre sem solicitar login (BUG-P1-02) |
| CT-009 | Passou | Passou | Lista de dicas exibida corretamente |
| CT-010 | Falhou | Falhou | Dica é favoritada, mas aparece como favorita para outro usuário (BUG-P1-03) |
| CT-011 | Passou | Passou | Dica desfavoritada sai da lista de favoritos |
| CT-012 | Passou | Passou | Favorito permanece após nova sessão (OBS-03) |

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

## Evidências

Pasta: `docs/testes/evidencias/pessoa1/`