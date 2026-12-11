import React from 'react';
import { render, waitFor } from '@testing-library/react-native';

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
jest.mock('@/services/productsService', () => ({
  productsService: {
    getAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    delete: jest.fn(),
  },
}));

import { productsService } from '@/services/productsService';
import HomeScreen from '../../../app/(tabs)/home';

const mockGetAll = productsService.getAll as jest.Mock;

const rejeicaoDeRede = () => {
  const erro = Object.assign(new Error('network unavailable'), {
    code: 'unavailable',
  });
  const promessa = Promise.reject(erro);
  promessa.catch(() => undefined);
  return promessa;
};

describe('CT-060 – Carregar dados sem internet', () => {
  beforeEach(() => {
    mockGetAll.mockImplementation(() => rejeicaoDeRede());
  });

  it('mostra uma mensagem de indisponibilidade quando a listagem falha', async () => {
    const tela = await render(<HomeScreen />);
    await waitFor(() => expect(mockGetAll).toHaveBeenCalled());

    // Evidência do estado atual: o erro é confundido com lista vazia.
    expect(tela.getByText('Nenhum produto ativo')).toBeTruthy();

    // O esperado do caso é avisar que os dados não puderam ser carregados.
    expect(
      await tela.findByText(
        /sem conex[ãa]o|sem internet|indispon[íi]vel|n[ãa]o foi poss[íi]vel carregar|falha (de )?conex[ãa]o|erro de conex[ãa]o|erro ao carregar/i,
      ),
    ).toBeTruthy();
  });
});
