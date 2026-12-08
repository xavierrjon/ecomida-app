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
jest.mock('@react-native-community/datetimepicker', () => {
  const ReactLib = require('react');
  const { Text, TouchableOpacity } = require('react-native');
  return ({ onChange }: any) =>
    ReactLib.createElement(
      TouchableOpacity,
      {
        onPress: () =>
          onChange(
            { type: 'set' },
            new Date(2026, 11, 31, 12, 0, 0),
          ),
      },
      ReactLib.createElement(Text, null, 'confirmar-data-teste'),
    );
});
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
const mockCreate = productsService.create as jest.Mock;

const rejeicaoDeRede = () => {
  const erro = Object.assign(new Error('network unavailable'), {
    code: 'unavailable',
  });
  const promessa = Promise.reject(erro);
  // Evita que o Jest trate a rejeição como unhandled; o app continua sem
  // tratar o erro, que é justamente o comportamento verificado no caso.
  promessa.catch(() => undefined);
  return promessa;
};

describe('CT-058 – Perder conexão durante cadastro', () => {
  beforeEach(() => {
    mockGetAll.mockResolvedValue([]);
    mockCreate.mockImplementation(() => rejeicaoDeRede());
  });

  it('informa o usuário e não cria dado quando o cadastro falha por rede', async () => {
    const tela = await render(<HomeScreen />);
    await waitFor(() => expect(mockGetAll).toHaveBeenCalled());

    await fireEvent.press(tela.getByText('plus'));
    expect(await tela.findByText('Cadastrar Produto')).toBeTruthy();

    await fireEvent.changeText(
      tela.getByPlaceholderText('Ex: Arroz, Leite...'),
      'Arroz CT058',
    );
    await fireEvent.press(tela.getByText('Selecione uma categoria'));
    await fireEvent.press(tela.getByText('Laticínio'));
    await fireEvent.press(tela.getByText('Selecionar data'));
    await fireEvent.press(tela.getByText('confirmar-data-teste'));
    await fireEvent.changeText(tela.getByPlaceholderText('Ex: 2'), '1');
    await fireEvent.press(tela.getByText('Selecione uma unidade'));
    await fireEvent.press(tela.getByText('Unidade'));

    await fireEvent.press(tela.getByText('Salvar'));

    expect(mockCreate).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(tela.queryByText('Cadastrar Produto')).toBeNull(),
    );
    expect(tela.queryByText('Arroz CT058')).toBeNull();

    // O esperado é uma mensagem de falha de conexão/indisponibilidade.
    expect(
      await tela.findByText(
        /sem conex[ãa]o|sem internet|indispon[íi]vel|n[ãa]o foi poss[íi]vel|falha (de )?conex[ãa]o|erro de conex[ãa]o/i,
      ),
    ).toBeTruthy();
  });
});
