import '../network-setup';
import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
}));
jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');
  return { SafeAreaView: (props: any) => ReactLib.createElement(View, props) };
});
jest.mock('@expo/vector-icons', () => {
  const ReactLib = require('react');
  const { Text } = require('react-native');
  const Icon = ({ name }: { name: string }) =>
    ReactLib.createElement(Text, null, name);
  return { Feather: Icon, MaterialCommunityIcons: Icon };
});
// Evita abrir o listener de autenticação do AuthContext: o serviço real já é
// autenticado diretamente pelo emulador.
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
}));

import { productsService } from '@/services/productsService';
import HomeScreen from '../../../app/(tabs)/home';
import {
  criarProdutoDTO,
  emailUnico,
  finalizarFirebase,
  lerDocumentoEmulador,
  limparDadosDoUsuario,
  limparProdutosDoUsuario,
  prepararUsuario,
} from '../helpers';

jest.setTimeout(30000);

const email = emailUnico('ct029');
let uid = '';

describe('CT-029 – Marcar alimento como consumido (RF10)', () => {
  beforeAll(async () => {
    uid = await prepararUsuario(email);
  });

  beforeEach(async () => {
    await limparProdutosDoUsuario(uid);
  });

  afterAll(async () => {
    if (uid) await limparDadosDoUsuario(uid);
    await finalizarFirebase();
  });

  it('persiste o status consumido no Firestore e o mantém na listagem do app', async () => {
    const criado = await productsService.create(
      criarProdutoDTO({ name: 'Queijo QA P3 CT029', quantity: 2 }),
    );

    const atualizado = await productsService.updateStatus(criado.id, 'consumido');
    expect(atualizado?.status).toBe('consumido');

    const produtos = await productsService.getAll();
    const noApp = produtos.find((item) => item.id === criado.id);
    expect(noApp?.status).toBe('consumido');

    const direto = await lerDocumentoEmulador('foods', criado.id);
    expect(direto).not.toBeNull();
    expect(direto).toMatchObject({
      name: 'Queijo QA P3 CT029',
      quantity: 2,
      status: 'consumido',
      userId: uid,
    });
  });

  it('move o alimento da aba Ativos para a aba Consumidos pela interface', async () => {
    await productsService.create(
      criarProdutoDTO({ name: 'Iogurte UI CT029', quantity: 1 }),
    );

    const tela = await render(<HomeScreen />);
    expect(await tela.findByText('Iogurte UI CT029')).toBeTruthy();

    await fireEvent.press(tela.getByText('Consumir'));

    await waitFor(
      () => expect(tela.queryByText('Iogurte UI CT029')).toBeNull(),
      { timeout: 10000 },
    );

    await fireEvent.press(tela.getByText(/Consumidos/));
    expect(await tela.findByText('Iogurte UI CT029')).toBeTruthy();
  });
});
