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
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: {
      uid: 'uid-p3-ct039',
      name: 'Pessoa 3 QA',
      email: 'p3.qa@ecomida.test',
      photo: null,
      createdAt: new Date(),
    },
    signOut: jest.fn(),
    updateUser: jest.fn(),
    changePassword: jest.fn(),
    updateUserPhoto: jest.fn(),
    removeProfilePhoto: jest.fn(),
  }),
}));

import ProfileScreen from '../../../app/profile';
import { notificationSettingsService } from '@/services/notificationSettingsService';
import { notificationsService } from '@/services/notificationsService';
import { dataRelativa, produto } from '../helpers';

const abrirPreferencias = async (tela: Awaited<ReturnType<typeof render>>) => {
  await fireEvent.press(tela.getByText('Preferências de Alertas'));
  expect(await tela.findByText('Configurações de Alertas')).toBeTruthy();
};

const desativarAlertas = async (tela: Awaited<ReturnType<typeof render>>) => {
  await abrirPreferencias(tela);
  const interruptores = tela.getAllByRole('switch');
  // O primeiro Switch é "Alertas Ativos".
  await fireEvent(interruptores[0], 'valueChange', false);
  await fireEvent.press(tela.getByText('Salvar'));
};

jest.setTimeout(15000);

describe('CT-039 – Desativar notificações (RF13/RN09)', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    const AsyncStorageModule = require('@react-native-async-storage/async-storage');
    const AsyncStorage = AsyncStorageModule.default ?? AsyncStorageModule;
    await AsyncStorage.clear();
    await notificationSettingsService.saveSettings(
      { alertsEnabled: true, daysBefore: 3, silentMode: false },
      'uid-p3-ct039',
    );
  });
  it('desativa o switch e mantém a escolha ao reabrir as preferências', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const tela = await render(<ProfileScreen />);

    await desativarAlertas(tela);

    await abrirPreferencias(tela);
    const interruptores = tela.getAllByRole('switch');
    expect(interruptores[0].props.value).toBe(false);
  });

  it('não gera alerta depois de desativar as notificações', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const alimento = produto({
      id: 'ct039',
      name: 'Iogurte QA P3',
      expirationDate: dataRelativa(2),
      status: 'ativo',
    });

    // Pré-condição: com os alertas ligados, esse alimento normalmente alerta.
    expect(notificationsService.generate([alimento])).toHaveLength(1);

    const tela = await render(<ProfileScreen />);
    await desativarAlertas(tela);

    // O esperado do caso é que o processamento respeite a desativação.
    expect(notificationsService.generate([alimento])).toHaveLength(0);
  });
});
