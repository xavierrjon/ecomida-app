# Base compartilhada de testes — EcoMida

> **Isto é uma sugestão de organização.** Cada integrante pode adaptar nomes de pastas, sufixos e fluxo de trabalho da forma que preferir. O que precisa continuar igual para todo mundo são os arquivos compartilhados de configuração (`package.json`, `package-lock.json`, `jest.config.js`, `jest.setup.js`, `firebase.json`, `firestore.rules`, `.firebaserc` e `.env.test.example`). Se precisar mudar algum deles, combine com o grupo ou abra uma alteração pequena e isolada para a branch `test/setup-ambiente`.

---

## 1. O que já está pronto

Na criação da infraestrutura compartilhada, a branch `test/setup-ambiente` continha apenas a base técnica (dependências e configurações), mas **nenhum caso de teste havia sido implementado**. Essa era a situação original daquela branch e **não reflete o estado atual do repositório**, que já possui testes implementados nas pastas de cada pessoa.

### Dependências de teste instaladas

| Pacote | Versão | Para que serve |
| --- | --- | --- |
| `jest` | 30.5.2 | Executor dos testes |
| `jest-expo` | 58.0.16 | Preset do Jest para Expo SDK 58 |
| `@testing-library/react-native` | 14.1.1 | Testes de componentes e integração de UI |
| `test-renderer` | 1.3.3 | Renderizador exigido pelo RNTL |
| `@types/jest` | 30.0.0 | Tipos do Jest para TypeScript |
| `firebase-tools` | 15.38.1 | Firebase CLI local do projeto, incluindo emuladores |
| `dotenv` | 17.4.2 | Carregar o `.env.test` no Jest |
| `expo-modules-core` | 58.2.1 | Compatibilidade de resolução do `jest-expo` |

O `@testing-library/jest-native` **não** foi instalado porque está descontinuado. Os matchers nativos do RNTL 14 já são carregados automaticamente quando o teste importa `@testing-library/react-native`.

### Configurações criadas

- `jest.config.js` — preset `jest-expo`, alias `@/`, setup compartilhado e busca apenas em `tests/**/*.test.{js,jsx,ts,tsx}`.
- `jest.setup.js` — mocks globais de AsyncStorage, `expo-notifications` e Cloudinary.
- `firebase.json` — emuladores de Authentication, Firestore e Emulator UI.
- `firestore.rules` — regras locais baseadas no dono do documento (`userId`).
- `.firebaserc` — projeto demo `demo-ecomida`, para não acessar produção.
- `.env.test.example` — modelo de variáveis locais de teste.
- `src/firebase/config.ts` — conexão opcional com os emuladores quando `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=true`.
- `.gitignore` — ignora `.env.test`, logs e dados locais dos emuladores.

### Mocks disponíveis para todos os testes

- **AsyncStorage**: mock oficial do pacote.
- **expo-notifications**: permissões, tokens, agendamento, canais, listeners e APIs principais simuladas.
- **Cloudinary**: `uploadImageToCloudinary` é substituído por um mock que devolve uma URL fictícia, sem acesso à rede.

Se algum teste precisar do comportamento real de um desses módulos, ele pode sobrescrever o mock localmente com `jest.unmock(...)` ou `jest.mock(...)` no próprio arquivo.

---

## 2. Antes de começar

### 2.1 Instalar dependências

Na raiz do projeto:

```bash
npm install
```

Sempre use **npm**, pois o projeto usa `package-lock.json`. Não troque para yarn/pnpm sem combinar com o grupo.

### 2.2 Criar o `.env.test`

Copie o modelo:

**Linux/macOS:**

```bash
cp .env.test.example .env.test
```

**Windows (PowerShell):**

```powershell
Copy-Item .env.test.example .env.test
```

Ajuste os valores locais. O arquivo `.env.test` **não é versionado** e não deve conter credenciais reais.

Variáveis principais:

```text
EXPO_PUBLIC_USE_FIREBASE_EMULATORS=true
EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1
EXPO_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT=9099
EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST=127.0.0.1
EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT=8080
```

Hosts conforme o ambiente:

- Computador e simulador iOS: `127.0.0.1`.
- **Android Emulator**: normalmente `10.0.2.2`.
- **Dispositivo físico**: IP local da máquina que está rodando os emuladores.

O Jest carrega automaticamente o `.env.test`. Para o Expo usar esse arquivo, inicie com `NODE_ENV=test`:

**Linux/macOS:**

```bash
NODE_ENV=test npx expo start
```

**Windows PowerShell:**

```powershell
$env:NODE_ENV="test"; npx expo start
```

**Windows CMD:**

```cmd
set NODE_ENV=test && npx expo start
```

### 2.3 Ferramentas individuais

Cada pessoa configura o que precisar no próprio sistema. Nada disso é instalado pelo repositório:

- Java 11+ para os emuladores do Firebase.
- Maestro CLI para E2E.
- Android Studio, Android SDK, ADB e emulador Android.
- Xcode/macOS para testes em iOS.
- Proxyman ou Charles Proxy para os casos de HTTPS.
- Android Studio Profiler e Xcode Instruments para desempenho.
- Dispositivo físico para os casos de notificação.
- Expo Go ou build de desenvolvimento.

---

## 3. Como organizar os testes

A sugestão abaixo mantém a divisão de responsabilidades do plano e evita conflitos entre as pessoas:

```text
tests/
├── p1-autenticacao-dicas-seguranca/
│   ├── unit/
│   ├── component/
│   └── integration/
├── p2-gerenciamento-alimentos/
│   ├── unit/
│   ├── component/
│   └── integration/
└── p3-status-alertas-sincronizacao/
    ├── unit/
    ├── component/
    └── integration/
```

Os fluxos E2E do Maestro podem ficar em uma subpasta `e2e/` dentro da pasta da pessoa:

```text
tests/p2-gerenciamento-alimentos/e2e/CT-055-fluxo-principal.yaml
```

As pastas `unit/`, `component/`, `integration/` e `e2e/` **ainda não existem**; cada pessoa pode criá-las quando começar. Também é permitido usar outro formato, desde que os comandos do projeto continuem encontrando os arquivos.

### Nomes de arquivos sugeridos

Para manter rastreabilidade com o plano:

```text
CT-001-cadastro-dados-validos.unit.test.ts
CT-005-login-credenciais-validas.component.test.tsx
CT-013-cadastro-alimento.integration.test.ts
CT-055-fluxo-principal.e2e.yaml
```

O padrão que os scripts usam é simples: o caminho ou o nome do arquivo deve conter `unit`, `component` ou `integration`.

- `CT-005-login.unit.test.tsx` → encontrado por `npm run test:unit`.
- `tests/p1-autenticacao-dicas-seguranca/integration/CT-013.test.ts` → encontrado por `npm run test:integration`.
- `CT-055-fluxo.yaml` → encontrado pelo Maestro em `npm run test:e2e`.

Se preferir outra convenção, ajuste os scripts ou combine com o grupo.

---

## 4. Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm test` | Roda todos os testes Jest encontrados em `tests/` |
| `npm run test:unit` | Roda somente caminhos/arquivos que contenham `unit` |
| `npm run test:component` | Roda somente caminhos/arquivos que contenham `component` |
| `npm run test:integration` | Roda somente caminhos/arquivos que contenham `integration` |
| `npm run test:e2e` | Executa `maestro test tests` |
| `npm run emulators` | Sobe Authentication (9099), Firestore (8080) e Emulator UI (4000) |

Os comandos Jest usam `--passWithNoTests`, então funcionam mesmo antes de existirem testes. O `test:e2e` precisa do Maestro CLI instalado e de pelo menos um fluxo `.yaml`.

### Exemplos

```bash
npm test
npm run test:unit
npm run test:component
npm run test:integration
```

Para um teste específico:

```bash
npx jest tests/p1-autenticacao-dicas-seguranca/unit/CT-005-login.unit.test.tsx --verbose
```

---

## 5. Firebase Local Emulator Suite

Em um terminal, na raiz do projeto:

```bash
npm run emulators
```

Serviços esperados:

| Serviço | Endereço |
| --- | --- |
| Authentication | `http://127.0.0.1:9099` |
| Firestore | `http://127.0.0.1:8080` |
| Emulator UI | `http://127.0.0.1:4000` |

O projeto padrão é `demo-ecomida`. O uso do prefixo `demo-` e do `singleProjectMode` evita que os testes acessem serviços de produção.

Para encerrar, use `Ctrl+C`.

Observações:

- É necessário ter **Java 11+** instalado.
- O `.firebaserc` já aponta para o projeto demo.
- As regras do Firestore estão em `firestore.rules`.
- Os testes de integração devem rodar com os emuladores ativos e com as variáveis do `.env.test` carregadas.
- Os testes unitários e de componente normalmente não precisam dos emuladores.

---

## 6. Divisão sugerida de responsabilidades

### Pessoa 1 — autenticação, dicas e segurança

Pasta sugerida: `tests/p1-autenticacao-dicas-seguranca/`

Casos do plano: CT-001 a CT-012, CT-042 a CT-044, CT-048 a CT-051 e CT-054.

Sugestão de ordem:

1. Cadastro e login.
2. Dicas e favoritos.
3. Segurança e sessão.
4. Compatibilidade e responsividade.

### Ennoile — gerenciamento de alimentos

Diretório dos testes: `tests/p2-gerenciamento-alimentos/` (arquivos de cadastro, visualização, edição/exclusão, desempenho e fluxo principal).

Casos do plano: CT-013 a CT-028, CT-045 a CT-047 e CT-055 (20 casos).

Situação resumida (09/12/2026): 20 casos automatizados, com 14 aprovados e 6 reprovados. Os testes manuais em Samsung Galaxy S20 FE, Android, executados em 08/12/2026 com a conta `Ennoile`, tiveram 16 aprovados, 2 parciais e 2 reprovados. Consolidado por caso: 14 aprovados, 2 parciais e 4 reprovados. Foram registrados dois defeitos principais (BUG-P2-01 e BUG-P2-02), nenhum corrigido.

Documentos e evidências:

- Relatório principal: [`../docs/testes/resultados/p2-resultados.md`](../docs/testes/resultados/p2-resultados.md)
- Pasta de evidências: [`../docs/testes/evidencias/pessoa2/`](../docs/testes/evidencias/pessoa2/)
- Prints dos testes manuais: [`../docs/testes/evidencias/pessoa2/imagens/`](../docs/testes/evidencias/pessoa2/imagens/)

Os detalhes dos resultados, as divergências entre testes automatizados e manuais, a descrição dos defeitos e o inventário de evidências ficam no relatório principal.

### Johnny — status, alertas e sincronização

Diretório dos testes: `tests/p3-status-alertas-sincronizacao/` (subpastas `status/`, `alertas/`, `sync-falhas/`, além de `helpers.ts` e `network-setup.ts`).

Casos do plano: CT-029 a CT-041, CT-052, CT-053 e CT-056 a CT-060 (20 casos).

Situação resumida (08/12/2026): 18 casos automatizados (11 aprovados e 7 reprovados) e 2 bloqueados (CT-052 e CT-053, por decisão de escopo e orçamento — não são defeitos). Nos 12 casos executados manualmente, 5 aprovados e 7 reprovados. Consolidado por caso: 11 aprovados, 7 reprovados e 2 bloqueados. Foram registrados seis defeitos (BUG-P3-01 a BUG-P3-06), nenhum corrigido.

Documentos e evidências:

- Relatório principal: [`../docs/testes/resultados/p3-resultados.md`](../docs/testes/resultados/p3-resultados.md)
- Pasta de evidências: [`../docs/testes/evidencias/pessoa3/`](../docs/testes/evidencias/pessoa3/)
- Ficha de coleta: [`../docs/testes/fichas/ficha-coleta-pessoa3.docx`](../docs/testes/fichas/ficha-coleta-pessoa3.docx)

Os detalhes de resultados, a descrição dos defeitos e o inventário de evidências ficam no relatório principal.

---

## 7. Fluxo de trabalho sugerido com Git

1. Atualize as referências:

```bash
git fetch origin
```

2. Crie sua branch a partir da base de testes:

```bash
git switch -c test/p1-autenticacao-dicas-seguranca origin/test/setup-ambiente
```

Sugestões de nomes:

- `test/p1-autenticacao-dicas-seguranca`
- `test/p2-gerenciamento-alimentos`
- `test/p3-status-alertas-sync`

3. Trabalhe apenas na sua pasta e nos seus arquivos.
4. Faça commits pequenos.
5. Antes de abrir o PR, faça rebase com a base:

```bash
git fetch origin
git rebase origin/test/setup-ambiente
```

6. Rode `npm test` novamente depois do rebase.
7. Envie a branch e abra um PR para `test/setup-ambiente`.
8. Não commite `node_modules`, `.env`, `.env.test` nem credenciais.

Se precisar alterar um arquivo compartilhado, avise o grupo e faça uma alteração pequena e isolada para a branch de setup.

---

## 8. Cuidados importantes

- Não acesse os serviços de produção do Firebase durante os testes.
- Use o `.env.test` local para apontar para os emuladores.
- Não versione credenciais, tokens ou senhas.
- Não altere as regras do Firestore apenas para fazer um teste passar sem combinar com o grupo.
- Evite dados fixos de data; calcule vencimentos a partir da data atual.
- Use usuários e dados próprios por pessoa para evitar conflito entre os testes.
- Casos que dependam de iOS, dispositivo físico, proxy ou profiler devem ser registrados como bloqueados quando a ferramenta não estiver disponível.
- As pastas com `.gitkeep` podem continuar assim até receberem os primeiros arquivos.
