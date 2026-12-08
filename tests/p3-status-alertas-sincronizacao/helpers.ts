/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Funções de apoio dos testes da Pessoa 3 (Johnny).
 *
 * As funções puras (datas e fábricas) podem ser usadas pelos testes unitários.
 * As funções de Firebase só carregam `@/firebase/config` quando chamadas, para
 * que os testes unitários não abram conexões nem deixem handles pendentes.
 *
 * `./network-setup` precisa ser avaliado antes de qualquer import do Firebase.
 * Por isso ele é o primeiro import deste módulo.
 */
import './network-setup';

import type { CreateProductDTO, Product, ProductStatus } from '@/types/product';

export const SENHA_P3 = 'SenhaP3!QA';

const projetoEmulador = process.env.FIREBASE_PROJECT_ID || 'demo-ecomida';
const hostFirestore =
  process.env.EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_HOST || '127.0.0.1';
const portaFirestore =
  process.env.EXPO_PUBLIC_FIREBASE_FIRESTORE_EMULATOR_PORT || '8080';

export const URL_FIRESTORE =
  `http://${hostFirestore}:${portaFirestore}/v1/projects/${projetoEmulador}` +
  '/databases/(default)/documents';

const AUTH_EMULADOR = { Authorization: 'Bearer owner' };

// ---------------------------------------------------------------------------
// Datas e massas de teste (sem datas fixas: sempre relativas à data base)
// ---------------------------------------------------------------------------

export const dataAoMeioDia = (base: Date, dias: number): Date => {
  const data = new Date(base);
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() + dias);
  return data;
};

export const formatarDataBR = (data: Date): string => {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getFullYear()}`;
};

export const diasAPartirDeHoje = (
  dias: number,
  base: Date = new Date(),
): Date => dataAoMeioDia(base, dias);

export const dataRelativa = (dias: number, base: Date = new Date()): string =>
  formatarDataBR(diasAPartirDeHoje(dias, base));

export const criarProdutoDTO = (
  over: Partial<CreateProductDTO> = {},
): CreateProductDTO => ({
  name: 'Iogurte QA P3',
  category: 'Laticínio',
  quantity: 1,
  unit: 'Unidade',
  expirationDate: dataRelativa(5),
  ...over,
});

export const produto = (over: Partial<Product> = {}): Product => ({
  id: 'p3-produto-1',
  name: 'Iogurte QA P3',
  category: 'Laticínio',
  quantity: 1,
  unit: 'Unidade',
  expirationDate: dataRelativa(2),
  status: 'ativo',
  ...over,
});

export const produtoComStatus = (
  status: ProductStatus,
  over: Partial<Product> = {},
): Product => produto({ status, ...over });

/** E-mail único por execução, para não colidir com outros integrantes. */
export const emailUnico = (prefixo: string): string =>
  `p3.qa+${prefixo}-${Date.now()}-${Math.floor(Math.random() * 10000)}@ecomida.test`;

// ---------------------------------------------------------------------------
// Firebase (usado apenas por testes de integração/UI com emulador)
// ---------------------------------------------------------------------------

const firebase = (): typeof import('@/firebase/config') =>
  require('@/firebase/config');

const firestore = (): typeof import('firebase/firestore') =>
  require('firebase/firestore');

const authSdk = (): typeof import('firebase/auth') => require('firebase/auth');

/**
 * Cria o usuário no Auth Emulator ou entra, caso ele já exista.
 * Devolve o uid autenticado.
 */
export async function prepararUsuario(
  email: string,
  senha: string = SENHA_P3,
): Promise<string> {
  const { auth } = firebase();
  const { createUserWithEmailAndPassword, signInWithEmailAndPassword } =
    authSdk();

  try {
    const credencial = await createUserWithEmailAndPassword(auth, email, senha);
    return credencial.user.uid;
  } catch (erro: any) {
    if (erro?.code !== 'auth/email-already-in-use') throw erro;
    const credencial = await signInWithEmailAndPassword(auth, email, senha);
    return credencial.user.uid;
  }
}

/** Cadastra pelo serviço real do app (também cria users/userSettings). */
export async function registrarUsuario(
  nome: string,
  email: string,
  senha: string = SENHA_P3,
): Promise<string> {
  const { authService } = require('@/services/authService');
  const usuario = await authService.register(nome, email, senha);
  return usuario.uid;
}

export async function entrar(
  email: string,
  senha: string = SENHA_P3,
): Promise<string> {
  const { auth } = firebase();
  const { signInWithEmailAndPassword } = authSdk();
  const credencial = await signInWithEmailAndPassword(auth, email, senha);
  return credencial.user.uid;
}

export async function sair(): Promise<void> {
  const { auth } = firebase();
  const { signOut } = authSdk();
  if (auth.currentUser) await signOut(auth);
}

export function uidAtual(): string {
  const { auth } = firebase();
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Nenhum usuário autenticado no emulador.');
  return uid;
}

// ---------------------------------------------------------------------------
// Leitura direta no Firestore Emulator (bypassa regras com "Bearer owner")
// ---------------------------------------------------------------------------

const converterValor = (valor: any): any => {
  if (!valor || typeof valor !== 'object') return valor;
  if ('stringValue' in valor) return valor.stringValue;
  if ('integerValue' in valor) return Number(valor.integerValue);
  if ('doubleValue' in valor) return Number(valor.doubleValue);
  if ('booleanValue' in valor) return valor.booleanValue;
  if ('timestampValue' in valor) return valor.timestampValue;
  if ('nullValue' in valor) return null;
  if ('mapValue' in valor) {
    return converterCampos(valor.mapValue.fields ?? {});
  }
  if ('arrayValue' in valor) {
    return (valor.arrayValue.values ?? []).map(converterValor);
  }
  return valor;
};

export const converterCampos = (
  campos: Record<string, any>,
): Record<string, any> =>
  Object.fromEntries(
    Object.entries(campos).map(([chave, valor]) => [
      chave,
      converterValor(valor),
    ]),
  );

/** Lê um documento direto do emulador, como o painel/Console faria. */
export async function lerDocumentoEmulador(
  colecao: string,
  id: string,
): Promise<Record<string, any> | null> {
  const resposta = await fetch(
    `${URL_FIRESTORE}/${colecao}/${encodeURIComponent(id)}`,
    { headers: AUTH_EMULADOR },
  );

  if (resposta.status === 404) return null;
  if (!resposta.ok) {
    throw new Error(
      `Falha ao ler ${colecao}/${id}: ${resposta.status} ${await resposta.text()}`,
    );
  }

  const json: any = await resposta.json();
  return { id, ...converterCampos(json.fields ?? {}) };
}

/** Espera um documento existir (e, opcionalmente, satisfazer um predicado). */
export async function esperarDocumento(
  colecao: string,
  id: string,
  predicado: (dados: Record<string, any>) => boolean = () => true,
  timeoutMs = 10000,
  intervaloMs = 200,
): Promise<Record<string, any> | null> {
  const limite = Date.now() + timeoutMs;
  let atual = await lerDocumentoEmulador(colecao, id);

  while ((!atual || !predicado(atual)) && Date.now() < limite) {
    await new Promise((resolver) => setTimeout(resolver, intervaloMs));
    atual = await lerDocumentoEmulador(colecao, id);
  }

  return atual;
}

const listarProdutosDoUsuario = async (
  uid: string,
): Promise<Array<Record<string, any>>> => {
  const resposta = await fetch(`${URL_FIRESTORE}/foods?pageSize=1000`, {
    headers: AUTH_EMULADOR,
  });
  if (!resposta.ok) return [];

  const json: any = await resposta.json();
  const documentos: any[] = json.documents ?? [];
  return documentos.filter(
    (documento) => documento.fields?.userId?.stringValue === uid,
  );
};

const apagarDocumento = async (caminhoRelativo: string): Promise<void> => {
  await fetch(`${URL_FIRESTORE}/${caminhoRelativo}`, {
    method: 'DELETE',
    headers: AUTH_EMULADOR,
  });
};

/**
 * Remove somente os alimentos criados pelo usuário informado.
 * A limpeza é feita por REST para funcionar mesmo depois de sair da conta.
 */
export async function limparProdutosDoUsuario(uid: string): Promise<void> {
  const documentos = await listarProdutosDoUsuario(uid);
  await Promise.all(
    documentos.map((documento) => {
      const caminho = String(documento.name).split('/documents/')[1];
      return apagarDocumento(caminho);
    }),
  );
}

/** Remove alimentos, `users/{uid}` e `userSettings/{uid}` do usuário de teste. */
export async function limparDadosDoUsuario(uid: string): Promise<void> {
  await limparProdutosDoUsuario(uid);
  await apagarDocumento(`users/${uid}`);
  await apagarDocumento(`userSettings/${uid}`);
}

/** Grava as preferências de alerta no documento real usado pelo cadastro. */
export async function gravarConfiguracoesAlerta(
  uid: string,
  dados: Record<string, any> = {},
): Promise<void> {
  const { db } = firebase();
  const { doc, setDoc } = firestore();
  await setDoc(doc(db, 'userSettings', uid), {
    userId: uid,
    notificationEnabled: true,
    daysBeforeExpiration: 3,
    ...dados,
  });
}

/** Encerra Auth/Firestore para o Jest conseguir sair do processo. */
export async function finalizarFirebase(): Promise<void> {
  const { auth, db } = firebase();
  const { signOut } = authSdk();
  const { terminate } = firestore();

  try {
    if (auth.currentUser) await signOut(auth);
  } catch {
    // O encerramento do Firestore abaixo continua sendo necessário.
  }
  await terminate(db);
}
