# Resultados de teste — Pessoa 1 (autenticação, dicas e segurança)

- **Data:** 08/12/2026
- **Branch:** test/p1-autenticacao-dicas-seguranca
- **Ambiente manual:** iPhone (iOS: _preencher_), Expo Go, Firebase Emulator Suite
- **Ambiente automatizado:** Jest + React Native Testing Library, Firebase simulado

## Resumo (CT-001 a CT-008)

6 aprovados e 2 reprovados nos testes manuais.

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

## Observações

- **OBS-01:** as mensagens de CT-006 e CT-007 revelam se um e-mail está cadastrado. Isso foi observado no emulador; o Firebase de produção pode devolver um erro genérico. Avaliar uma mensagem única, como "E-mail ou senha inválidos".
- **OBS-02:** a tela de cadastro exige "Confirmar senha", campo ausente nos casos CT-001 a CT-004.

## Evidências

Pasta: `docs/testes/evidencias/pessoa1/`