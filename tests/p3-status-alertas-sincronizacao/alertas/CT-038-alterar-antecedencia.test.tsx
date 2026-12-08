import '../network-setup';
import React from 'react';
import { Alert } from 'react-native';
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
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  MediaTypeOptions: { Images: 'Images' },
}));

let mockUser: any = null;
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    signOut: jest.fn(),
    updateUser: jest.fn(),
    changePassword: jest.fn(),
    updateUserPhoto: jest.fn(),
    removeProfilePhoto: jest.fn(),
  }),
}));

import ProfileScreen from '../../../app/profile';
import {
  emailUnico,
  esperarDocumento,
  finalizarFirebase,
  gravarConfiguracoesAlerta,
  limparDadosDoUsuario,
  prepararUsuario,
} from '../helpers';

jest.setTimeout(30000);

const email = emailUnico('ct038');
let uid = '';

const abrirPreferencias = async (tela: Awaited<ReturnType<typeof render>>) => {
  await fireEvent.press(tela.getByText('Preferências de Alertas'));
  expect(await tela.findByText('Configurações de Alertas')).toBeTruthy();
};

const alterarParaCincoDias = async (
  tela: Awaited<ReturnType<typeof render>>,
) => {
  await abrirPreferencias(tela);
  await fireEvent.press(tela.getByText('3 dias'));
  await fireEvent.press(tela.getByText('5 dias'));
  expect(tela.getByText('5 dias')).toBeTruthy();
  await fireEvent.press(tela.getByText('Salvar'));
};

describe('CT-038 – Alterar antecedência do alerta (RF13)', () => {
  beforeAll(async () => {
    uid = await prepararUsuario(email);
    mockUser = {
      uid,
      name: 'Pessoa 3 QA',
      email,
      photo: null,
      createdAt: new Date(),
    };
  });

  beforeEach(async () => {
    await gravarConfiguracoesAlerta(uid, { daysBeforeExpiration: 3 });
  });

  afterAll(async () => {
    if (uid) await limparDadosDoUsuario(uid);
    await finalizarFirebase();
  });

  it('permite selecionar 5 dias e mantém a seleção ao reabrir a tela', async () => {
    const alertaSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const tela = await render(<ProfileScreen />);

    await alterarParaCincoDias(tela);

    expect(alertaSpy).toHaveBeenCalledWith(
      'Sucesso',
      'Preferências de alertas atualizadas!',
    );

    await abrirPreferencias(tela);
    expect(await tela.findByText('5 dias')).toBeTruthy();
  });

  it('persiste a antecedência alterada para 5 dias (RN07)', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const tela = await render(<ProfileScreen />);

    await alterarParaCincoDias(tela);

    const configuracoes = await esperarDocumento(
      'userSettings',
      uid,
      (dados) =>
        (dados.daysBeforeExpiration ?? dados.daysBefore) === 5,
      1500,
    );

    const persistido =
      configuracoes?.daysBeforeExpiration ?? configuracoes?.daysBefore;
    expect(persistido).toBe(5);
  });
});
