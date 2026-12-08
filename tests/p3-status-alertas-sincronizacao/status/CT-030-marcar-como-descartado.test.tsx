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

const email = emailUnico('ct030');
let uid = '';

describe('CT-030 – Marcar alimento como descartado (RF11)', () => {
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

  it('persiste o status descartado no Firestore e o mantém na listagem do app', async () => {
    const criado = await productsService.create(
      criarProdutoDTO({ name: 'Leite QA P3 CT030', quantity: 1 }),
    );

    const atualizado = await productsService.updateStatus(
      criado.id,
      'descartado',
    );
    expect(atualizado?.status).toBe('descartado');

    const produtos = await productsService.getAll();
    const noApp = produtos.find((item) => item.id === criado.id);
    expect(noApp?.status).toBe('descartado');

    const direto = await lerDocumentoEmulador('foods', criado.id);
    expect(direto).not.toBeNull();
    expect(direto).toMatchObject({
      name: 'Leite QA P3 CT030',
      quantity: 1,
      status: 'descartado',
      userId: uid,
    });
  });

  it('move o alimento da aba Ativos para a aba Descartados pela interface', async () => {
    await productsService.create(
      criarProdutoDTO({ name: 'Pão UI CT030', quantity: 1 }),
    );

    const tela = await render(<HomeScreen />);
    expect(await tela.findByText('Pão UI CT030')).toBeTruthy();

    await fireEvent.press(tela.getByText('Descartar'));

    await waitFor(
      () => expect(tela.queryByText('Pão UI CT030')).toBeNull(),
      { timeout: 10000 },
    );

    await fireEvent.press(tela.getByText(/Descartados/));
    expect(await tela.findByText('Pão UI CT030')).toBeTruthy();
  });
});
