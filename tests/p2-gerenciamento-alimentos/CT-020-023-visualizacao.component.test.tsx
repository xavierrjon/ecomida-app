/// <reference types="jest" />
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import HomeScreen from "../../app/(tabs)/home";

const mockGetAll = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
  },
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { uid: "teste-p2", photo: null },
  }),
}));

jest.mock("@/services/productsService", () => ({
  productsService: {
    getAll: (...args: unknown[]) => mockGetAll(...args),
    create: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/services/notificationsService", () => ({
  notificationsService: {
    generate: jest.fn(() => []),
  },
}));

jest.mock("@/components/home/AddProductModal", () => () => null);

jest.mock("@/components/home/EditProductModal", () => {
  const React = require("react");
  const { Modal, Text, View } = require("react-native");

  return function MockEditProductModal({
    visible,
    product,
  }: {
    visible: boolean;
    product: {
      name: string;
      category: string;
      quantity: number;
      unit: string;
      expirationDate: string;
    } | null;
  }) {
    if (!visible || !product) return null;

    return React.createElement(
      Modal,
      { visible: true, transparent: true },
      React.createElement(
        View,
        null,
        React.createElement(Text, null, product.name),
        React.createElement(Text, null, product.category),
        React.createElement(Text, null, `${product.quantity} ${product.unit}`),
        React.createElement(Text, null, product.expirationDate),
      ),
    );
  };
});

const arrozAtivo = {
  id: "arroz-1",
  name: "Arroz",
  category: "Outros",
  quantity: 2,
  unit: "Unidade",
  expirationDate: "20/12/2026",
  status: "ativo" as const,
};

const leiteAtivo = {
  id: "leite-1",
  name: "Leite",
  category: "Laticínio",
  quantity: 1,
  unit: "Litro",
  expirationDate: "22/12/2026",
  status: "ativo" as const,
};

const feijaoAtivo = {
  id: "feijao-1",
  name: "Feijão",
  category: "Outros",
  quantity: 1,
  unit: "Pacote",
  expirationDate: "24/12/2026",
  status: "ativo" as const,
};

beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  cleanup();
});

describe("CT-020 - Visualizar alimentos cadastrados", () => {
  it("apresenta os cards dos alimentos ativos cadastrados", async () => {
    mockGetAll.mockResolvedValue([arrozAtivo, leiteAtivo, feijaoAtivo]);

    await render(<HomeScreen />);

    expect(await screen.findByText("Arroz")).toBeTruthy();
    expect(await screen.findByText("Leite")).toBeTruthy();
    expect(await screen.findByText("Feijão")).toBeTruthy();
    expect(screen.getByText("Ativos (3)")).toBeTruthy();
    expect(screen.getByText("20/12/2026")).toBeTruthy();
  });
});

describe("CT-021 - Visualizar lista sem alimentos cadastrados", () => {
  it("exibe o estado vazio com orientação para adicionar alimento", async () => {
    mockGetAll.mockResolvedValue([]);

    await render(<HomeScreen />);

    expect(await screen.findByText("Nenhum produto ativo")).toBeTruthy();
    expect(
      screen.getByText("Clique em + para adicionar seu primeiro alimento."),
    ).toBeTruthy();
  });
});

describe("CT-022 - Selecionar alimento", () => {
  it("abre os detalhes do alimento ativo selecionado", async () => {
    mockGetAll.mockResolvedValue([arrozAtivo]);

    await render(<HomeScreen />);

    fireEvent.press(await screen.findByText("Arroz"));

    await waitFor(() => {
      expect(screen.getAllByText("Arroz").length).toBeGreaterThanOrEqual(2);
      expect(screen.getAllByText("Outros").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("2 Unidade")).toBeTruthy();
      expect(screen.getAllByText("20/12/2026").length).toBeGreaterThanOrEqual(1);
    });
  });
});

describe("CT-023 - Exibição somente de alimentos ativos", () => {
  it("não apresenta alimentos consumidos ou descartados na aba Ativos", async () => {
    mockGetAll.mockResolvedValue([
      arrozAtivo,
      {
        id: "leite-2",
        name: "Leite",
        category: "Laticínio",
        quantity: 1,
        unit: "Litro",
        expirationDate: "22/12/2026",
        status: "consumido" as const,
      },
      {
        id: "feijao-2",
        name: "Feijão",
        category: "Outros",
        quantity: 1,
        unit: "Pacote",
        expirationDate: "24/12/2026",
        status: "descartado" as const,
      },
    ]);

    await render(<HomeScreen />);

    expect(await screen.findByText("Arroz")).toBeTruthy();
    expect(screen.queryByText("Leite")).toBeNull();
    expect(screen.queryByText("Feijão")).toBeNull();
    expect(screen.getByText("Ativos (1)")).toBeTruthy();
  });
});
