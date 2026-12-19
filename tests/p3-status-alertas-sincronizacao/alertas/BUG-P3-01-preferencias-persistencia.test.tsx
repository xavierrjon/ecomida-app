import '../network-setup';
import React from 'react';
import { Alert } from 'react-native';
import {
  cleanup,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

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

import NotificationsScreen from '../../../app/notifications';
import ProfileScreen from '../../../app/profile';
import { notificationsService } from '@/services/notificationsService';
import { notificationSettingsService } from '@/services/notificationSettingsService';
import { productsService } from '@/services/productsService';
import {
  dataRelativa,
  emailUnico,
  esperarDocumento,
  finalizarFirebase,
  gravarConfiguracoesAlerta,
  limparDadosDoUsuario,
  prepararUsuario,
  produto,
} from '../helpers';

jest.setTimeout(30000);

const email = emailUnico('bugp301');
let uid = '';

const abrirPreferencias = async (tela: Awaited<ReturnType<typeof render>>) => {
  await fireEvent.press(tela.getByText('Preferências de Alertas'));
  expect(await tela.findByText('Configurações de Alertas')).toBeTruthy();
};

const alterarParaCincoDiasESalvar = async (
  tela: Awaited<ReturnType<typeof render>>,
) => {
  await abrirPreferencias(tela);
  await fireEvent.press(tela.getByText('3 dias'));
  await fireEvent.press(await tela.findByText('5 dias'));
  expect(tela.getByText('5 dias')).toBeTruthy();
  await fireEvent.press(tela.getByText('Salvar'));
};

const apagarConfiguracoes = async () => {
  const { db } = require('@/firebase/config');
  const { deleteDoc, doc } = require('firebase/firestore');
  await deleteDoc(doc(db, 'userSettings', uid));
};

describe('BUG-P3-01 – Persistência e recuperação das preferências de alerta', () => {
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

  afterEach(() => {
    jest.useRealTimers();
    cleanup();
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    if (uid) await limparDadosDoUsuario(uid);
    await finalizarFirebase();
  });

  it('salva a preferência de 5 dias no Firestore do usuário autenticado', async () => {
    const alertaSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const tela = await render(<ProfileScreen />);

    await alterarParaCincoDiasESalvar(tela);

    await waitFor(() =>
      expect(alertaSpy).toHaveBeenCalledWith(
        'Sucesso',
        'Preferências de alertas atualizadas!',
      ),
    );

    const configuracoes = await esperarDocumento(
      'userSettings',
      uid,
      (dados) => dados.daysBeforeExpiration === 5,
      3000,
    );

    expect(configuracoes).toMatchObject({
      userId: uid,
      notificationEnabled: true,
      daysBeforeExpiration: 5,
    });
  });

  it('recupera a preferência de 5 dias já persistida ao abrir a tela', async () => {
    await gravarConfiguracoesAlerta(uid, { daysBeforeExpiration: 5 });
    const tela = await render(<ProfileScreen />);

    await abrirPreferencias(tela);

    expect(await tela.findByText('5 dias')).toBeTruthy();
    expect(
      tela.queryByText('Não foi possível carregar as preferências de alertas.'),
    ).toBeNull();
  });

  it('mantém a preferência após fechar e reabrir o fluxo da tela', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const primeiraTela = await render(<ProfileScreen />);

    await alterarParaCincoDiasESalvar(primeiraTela);
    await esperarDocumento(
      'userSettings',
      uid,
      (dados) => dados.daysBeforeExpiration === 5,
      3000,
    );
    await primeiraTela.unmount();

    const segundaTela = await render(<ProfileScreen />);
    await abrirPreferencias(segundaTela);

    expect(await segundaTela.findByText('5 dias')).toBeTruthy();
  });

  it('usa o padrão de 3 dias quando o usuário não possui configuração salva', async () => {
    await apagarConfiguracoes();
    const AsyncStorageModule = require('@react-native-async-storage/async-storage');
    const AsyncStorage = AsyncStorageModule.default ?? AsyncStorageModule;
    await AsyncStorage.clear();
    const tela = await render(<ProfileScreen />);

    await abrirPreferencias(tela);
    await waitFor(() =>
      expect(tela.queryByText('Carregando preferências...')).toBeNull(),
    );

    expect(tela.getByText('3 dias')).toBeTruthy();
    expect(
      tela.queryByText('Não foi possível carregar as preferências de alertas.'),
    ).toBeNull();
  });

  it('informa erro e não confirma sucesso quando a gravação falha', async () => {
    const alertaSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest
      .spyOn(notificationSettingsService, 'saveSettings')
      .mockRejectedValueOnce(new Error('Falha ao salvar preferências'));

    const tela = await render(<ProfileScreen />);
    await alterarParaCincoDiasESalvar(tela);

    await waitFor(() =>
      expect(alertaSpy).toHaveBeenCalledWith(
        'Erro',
        'Falha ao salvar preferências',
      ),
    );
    expect(alertaSpy).not.toHaveBeenCalledWith(
      'Sucesso',
      'Preferências de alertas atualizadas!',
    );
    expect(await tela.findByText('Configurações de Alertas')).toBeTruthy();

    const configuracoes = await esperarDocumento('userSettings', uid);
    expect(configuracoes?.daysBeforeExpiration).toBe(3);
  });

  it('exibe erro ao falhar a recuperação sem confirmar uma preferência persistida', async () => {
    const alertaSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest
      .spyOn(notificationSettingsService, 'getSettings')
      .mockRejectedValueOnce(new Error('network unavailable'));

    const tela = await render(<ProfileScreen />);
    await abrirPreferencias(tela);

    expect(
      await tela.findByText(
        'Não foi possível carregar as preferências de alertas.',
      ),
    ).toBeTruthy();
    expect(alertaSpy).not.toHaveBeenCalledWith(
      'Sucesso',
      'Preferências de alertas atualizadas!',
    );
  });

  it('substitui 3 por 5 dias e a geração dos alertas passa a usar o novo valor', async () => {
    const AGORA = new Date(2026, 11, 10, 12, 0, 0);
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    await notificationSettingsService.saveSettings({
      alertsEnabled: true,
      daysBefore: 3,
      silentMode: false,
    });
    const configuracaoInicial =
      await notificationSettingsService.getSettings();
    expect(configuracaoInicial.daysBefore).toBe(3);

    const produtoQuatroDias = produto({
      id: 'bug-p3-01-dia-4',
      expirationDate: dataRelativa(4, AGORA),
    });
    const produtoSeisDias = produto({
      id: 'bug-p3-01-dia-6',
      expirationDate: dataRelativa(6, AGORA),
    });

    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
    expect(
      notificationsService.generate(
        [produtoQuatroDias, produtoSeisDias],
        configuracaoInicial,
      ),
    ).toHaveLength(0);
    jest.useRealTimers();

    const tela = await render(<ProfileScreen />);
    await alterarParaCincoDiasESalvar(tela);
    await esperarDocumento(
      'userSettings',
      uid,
      (dados) => dados.daysBeforeExpiration === 5,
      3000,
    );

    const configuracaoAtualizada =
      await notificationSettingsService.getSettings();
    expect(configuracaoAtualizada.daysBefore).toBe(5);

    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
    const alertasAtualizados = notificationsService.generate(
      [produtoQuatroDias, produtoSeisDias],
      configuracaoAtualizada,
    );
    expect(alertasAtualizados).toHaveLength(1);
    expect(alertasAtualizados[0].id).toBe('bug-p3-01-dia-4');
  });

  it('gera os alertas da tela de notificações com a antecedência persistida', async () => {
    const alimentoQuatroDias = produto({
      id: 'bug-p3-01-tela-dia-4',
      name: 'Alimento BUG P3-01 Quatro Dias',
      expirationDate: dataRelativa(4),
    });
    jest
      .spyOn(productsService, 'getAll')
      .mockResolvedValue([alimentoQuatroDias]);

    await notificationSettingsService.saveSettings({
      alertsEnabled: true,
      daysBefore: 5,
      silentMode: false,
    });

    const telaCincoDias = await render(<NotificationsScreen />);
    expect(
      await telaCincoDias.findByText('Alimento BUG P3-01 Quatro Dias'),
    ).toBeTruthy();
    await telaCincoDias.unmount();

    await notificationSettingsService.saveSettings({
      alertsEnabled: true,
      daysBefore: 3,
      silentMode: false,
    });

    const telaTresDias = await render(<NotificationsScreen />);
    expect(await telaTresDias.findByText('Tudo em dia')).toBeTruthy();
    expect(
      telaTresDias.queryByText('Alimento BUG P3-01 Quatro Dias'),
    ).toBeNull();
  });
});
