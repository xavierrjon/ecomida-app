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
const mockUpdate = productsService.update as jest.Mock;

const rejeicaoDeRede = () => {
  const erro = Object.assign(new Error('network unavailable'), {
    code: 'unavailable',
  });
  const promessa = Promise.reject(erro);
  promessa.catch(() => undefined);
  return promessa;
};

describe('CT-059 – Perder conexão durante edição', () => {
  beforeEach(() => {
    mockGetAll.mockResolvedValue([
      produto({
        id: 'produto-ct059',
        name: 'Arroz CT059',
        category: 'Outros',
        quantity: 1,
        unit: 'Unidade',
        status: 'ativo',
      }),
    ]);
    mockUpdate.mockImplementation(() => rejeicaoDeRede());
  });

  it('informa o usuário e preserva os valores anteriores quando a edição falha', async () => {
    const tela = await render(<HomeScreen />);
    expect(await tela.findByText('Arroz CT059')).toBeTruthy();

    await fireEvent.press(tela.getByText('Arroz CT059'));
    expect(await tela.findByText('Editar Produto')).toBeTruthy();

    await fireEvent.changeText(
      tela.getByDisplayValue('Arroz CT059'),
      'Arroz Alterado CT059',
    );
    await fireEvent.press(tela.getByText('Salvar Alterações'));

    expect(mockUpdate).toHaveBeenCalledWith(
      'produto-ct059',
      expect.objectContaining({ name: 'Arroz Alterado CT059' }),
    );

    // A edição falhou: a tela continua com o formulário aberto, mas precisa
    // avisar o usuário e não pode recarregar como se tivesse salvo.
    await waitFor(() => expect(mockGetAll).toHaveBeenCalledTimes(1));
    expect(tela.getByDisplayValue('Arroz Alterado CT059')).toBeTruthy();

    expect(
      await tela.findByText(
        /sem conex[ãa]o|sem internet|indispon[íi]vel|n[ãa]o foi poss[íi]vel|falha (de )?conex[ãa]o|erro de conex[ãa]o/i,
      ),
    ).toBeTruthy();
  });
});
