/// <reference types="jest" />
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import HomeScreen from "../../app/(tabs)/home";
import EditProductModal from "@/components/home/EditProductModal";
import { Product } from "@/types/product";

const mockGetAll = jest.fn();
const mockUpdate = jest.fn();

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "teste-p2", photo: null } }),
}));

jest.mock("@/services/productsService", () => ({
  productsService: {
    getAll: (...args: unknown[]) => mockGetAll(...args),
    update: (...args: unknown[]) => mockUpdate(...args),
    create: jest.fn(),
    updateStatus: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/services/notificationsService", () => ({
  notificationsService: { generate: jest.fn(() => []) },
}));

const arroz: Product = {
  id: "arroz-1",
  name: "Arroz",
  category: "Outros",
  quantity: 2,
  unit: "Unidade",
  expirationDate: "20/12/2026",
  status: "ativo",
};

beforeEach(() => {
  jest.clearAllMocks();
  (global as typeof globalThis & { alert: jest.Mock }).alert = jest.fn();
});

afterEach(() => {
  cleanup();
});

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

describe("CT-045 - Medir carregamento da lista de alimentos", () => {
  it("apresenta a listagem completa em até 2 segundos", async () => {
    mockGetAll.mockImplementation(async () => {
      await delay(150);
      return [arroz];
    });

    const inicio = Date.now();
    await render(<HomeScreen />);

    expect(await screen.findByText("Arroz", {}, { timeout: 2000 })).toBeTruthy();
    const elapsed = Date.now() - inicio;

    expect(elapsed).toBeLessThanOrEqual(2000);
  });
});

describe("CT-046 - Medir seleção de alimento", () => {
  it("apresenta os detalhes em até 2 segundos após selecionar", async () => {
    mockGetAll.mockResolvedValue([arroz]);

    await render(<HomeScreen />);
    await screen.findByText("Arroz");

    const inicio = Date.now();

    await act(async () => {
      fireEvent.press(screen.getByText("Arroz"));
    });

    expect(await screen.findByText("Editar Produto", {}, { timeout: 2000 })).toBeTruthy();
    const elapsed = Date.now() - inicio;

    expect(elapsed).toBeLessThanOrEqual(2000);
  });
});

describe("CT-047 - Medir atualização de alimento", () => {
  it("conclui a atualização em até 2 segundos", async () => {
    let atualizacaoConcluida = false;

    const onSave = jest.fn(async () => {
      await delay(150);
      atualizacaoConcluida = true;
      mockUpdate();
    });

    await render(
      <EditProductModal
        visible
        product={arroz}
        onClose={jest.fn()}
        onSave={onSave}
        onDelete={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.changeText(await screen.findByPlaceholderText("Quantidade"), "3");
    });

    const inicio = Date.now();

    await act(async () => {
      fireEvent.press(screen.getByText("Salvar Alterações"));
    });

    await waitFor(() => {
      expect(atualizacaoConcluida).toBe(true);
    }, { timeout: 2000 });

    const elapsed = Date.now() - inicio;

    expect(onSave).toHaveBeenCalled();
    expect(elapsed).toBeLessThanOrEqual(2000);
  });
});
