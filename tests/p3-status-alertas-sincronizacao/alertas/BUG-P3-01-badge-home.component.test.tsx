/// <reference types="jest" />
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import React from 'react';

import HomeScreen from '../../../app/(tabs)/home';

let mockFocusEffect: (() => void) | null = null;
let mockSettings = {
  alertsEnabled: true,
  daysBefore: 5,
  silentMode: false,
};
const mockGetAll = jest.fn();

jest.mock('expo-router', () => {
  const ReactLib = require('react');

  return {
    router: {
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    },
    useFocusEffect: (effect: () => void) => {
      mockFocusEffect = effect;
      ReactLib.useEffect(effect, [effect]);
    },
  };
});

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('@expo/vector-icons', () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'teste-bug-p3-01', photo: null },
  }),
}));

jest.mock('@/services/productsService', () => ({
  productsService: {
    getAll: (...args: unknown[]) => mockGetAll(...args),
    create: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('@/services/notificationSettingsService', () => ({
  notificationSettingsService: {
    getSettingsOrDefault: jest.fn(async () => mockSettings),
  },
}));

jest.mock('@/components/home/AddProductModal', () => () => null);
jest.mock('@/components/home/EditProductModal', () => () => null);

const dataRelativa = (dias: number) => {
  const data = new Date();
  data.setHours(12, 0, 0, 0);
  data.setDate(data.getDate() + dias);

  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');

  return `${dia}/${mes}/${data.getFullYear()}`;
};

const produtoVencendoEmQuatroDias = {
  id: 'produto-dia-4',
  name: 'Iogurte',
  category: 'Laticínio',
  quantity: 1,
  unit: 'Unidade',
  expirationDate: dataRelativa(4),
  status: 'ativo' as const,
};

beforeEach(() => {
  jest.clearAllMocks();
  mockFocusEffect = null;
  mockSettings = {
    alertsEnabled: true,
    daysBefore: 5,
    silentMode: false,
  };
  mockGetAll.mockResolvedValue([produtoVencendoEmQuatroDias]);
});

afterEach(() => {
  cleanup();
});

describe('BUG-P3-01 – Badge da Home acompanha a antecedência ao retomar o foco', () => {
  it('remove o badge ao voltar para a Home após alterar a antecedência de 5 para 3 dias', async () => {
    await render(<HomeScreen />);

    expect(await screen.findByText('1')).toBeTruthy();
    expect(mockFocusEffect).not.toBeNull();

    mockSettings = {
      ...mockSettings,
      daysBefore: 3,
    };

    await act(async () => {
      mockFocusEffect?.();
    });

    await waitFor(() => {
      expect(screen.queryByText('1')).toBeNull();
    });
  });
});
