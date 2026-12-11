import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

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
import { produto } from '../helpers';

const mockGetAll = productsService.getAll as jest.Mock;

describe('CT-033 – Consumido sai da lista principal (RN08)', () => {
  beforeEach(() => {
    mockGetAll.mockResolvedValue([
      produto({ id: 'ativo-ct033', name: 'Ativo CT033', status: 'ativo' }),
      produto({
        id: 'consumido-ct033',
        name: 'Consumido CT033',
        status: 'consumido',
      }),
    ]);
  });

  it('não mostra o consumido na aba Ativos e o mostra em Consumidos', async () => {
    const tela = await render(<HomeScreen />);

    expect(await tela.findByText('Ativo CT033')).toBeTruthy();
    expect(tela.queryByText('Consumido CT033')).toBeNull();

    await fireEvent.press(tela.getByText(/Consumidos/));

    expect(await tela.findByText('Consumido CT033')).toBeTruthy();
    expect(tela.queryByText('Ativo CT033')).toBeNull();
  });
});
