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

describe('CT-034 – Descartado sai da lista principal (RN08)', () => {
  beforeEach(() => {
    mockGetAll.mockResolvedValue([
      produto({ id: 'ativo-ct034', name: 'Ativo CT034', status: 'ativo' }),
      produto({
        id: 'descartado-ct034',
        name: 'Descartado CT034',
        status: 'descartado',
      }),
    ]);
  });

  it('não mostra o descartado na aba Ativos e o mostra em Descartados', async () => {
    const tela = await render(<HomeScreen />);

    expect(await tela.findByText('Ativo CT034')).toBeTruthy();
    expect(tela.queryByText('Descartado CT034')).toBeNull();

    await fireEvent.press(tela.getByText(/Descartados/));

    expect(await tela.findByText('Descartado CT034')).toBeTruthy();
    expect(tela.queryByText('Ativo CT034')).toBeNull();
  });
});
