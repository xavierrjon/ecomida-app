/// <reference types="jest" />
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import HomeScreen from "../../app/(tabs)/home";

const mockGetAll = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockUpdateStatus = jest.fn();

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock("@expo/vector-icons", () => {
  const React = require("react");
  const { Text } = require("react-native");

  return {
    Feather: ({ name }: { name: string }) =>
      React.createElement(Text, null, name === "plus" ? "+" : name),
    MaterialCommunityIcons: () => null,
  };
});

jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { uid: "teste-p2", photo: null } }),
}));

jest.mock("@/services/productsService", () => ({
  productsService: {
    getAll: (...args: unknown[]) => mockGetAll(...args),
    create: (...args: unknown[]) => mockCreate(...args),
    update: (...args: unknown[]) => mockUpdate(...args),
    updateStatus: (...args: unknown[]) => mockUpdateStatus(...args),
    delete: jest.fn(),
  },
}));

jest.mock("@/services/notificationsService", () => ({
  notificationsService: { generate: jest.fn(() => []) },
}));

jest.mock("@/components/home/AddProductModal", () => {
  const React = require("react");
  const { Modal, Pressable, Text, View } = require("react-native");

  return function MockAddProductModal({
    visible,
    onClose,
    onSave,
  }: {
    visible: boolean;
    onClose: () => void;
    onSave: (product: object) => void;
  }) {
    if (!visible) return null;

    return React.createElement(
      Modal,
      { visible: true, transparent: true },
      React.createElement(
        View,
        null,
        React.createElement(Text, null, "Cadastrar Produto"),
        React.createElement(
          Pressable,
          {
            testID: "cadastrar-arroz",
            onPress: () => {
              onSave({
                name: "Arroz",
                category: "Outros",
                quantity: 2,
                unit: "Unidade",
                expirationDate: "20/12/2026",
              });
              onClose();
            },
          },
          React.createElement(Text, null, "Cadastrar alimento"),
        ),
      ),
    );
  };
});

jest.mock("@/components/home/EditProductModal", () => {
  const React = require("react");
  const { Modal, Pressable, Text, View } = require("react-native");

  return function MockEditProductModal({
    visible,
    product,
    onClose,
    onSave,
  }: {
    visible: boolean;
    product: {
      id: string;
      name: string;
      quantity: number;
      expirationDate: string;
    } | null;
    onClose: () => void;
    onSave: (id: string, data: object) => void;
  }) {
    if (!visible || !product) return null;

    return React.createElement(
      Modal,
      { visible: true, transparent: true },
      React.createElement(
        View,
        null,
        React.createElement(Text, null, "Editar Produto"),
        React.createElement(Text, null, product.name),
        React.createElement(
          Pressable,
          {
            testID: "editar-arroz",
            onPress: () => {
              onSave(product.id, {
                name: "Arroz integral",
                quantity: 3,
                expirationDate: "25/12/2026",
              });
              onClose();
            },
          },
          React.createElement(Text, null, "Salvar edição"),
        ),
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

beforeEach(() => {
  jest.clearAllMocks();
  mockGetAll.mockResolvedValue([arrozAtivo]);
  mockCreate.mockResolvedValue(arrozAtivo);
  mockUpdate.mockResolvedValue(arrozAtivo);
  mockUpdateStatus.mockResolvedValue(arrozAtivo);
});

afterEach(() => {
  cleanup();
});

describe("CT-055 - Executar fluxo principal de gerenciamento", () => {
  it("permite localizar e executar cadastro, seleção, edição e mudança de status", async () => {
    mockGetAll.mockResolvedValue([]);

    await render(<HomeScreen />);

    expect(await screen.findByText("Meus Produtos")).toBeTruthy();

    await act(async () => {
      fireEvent.press(await screen.findByText("+"));
    });

    expect(await screen.findByText("Cadastrar Produto")).toBeTruthy();

    mockGetAll.mockResolvedValue([arrozAtivo]);

    await act(async () => {
      fireEvent.press(screen.getByTestId("cadastrar-arroz"));
    });

    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ name: "Arroz" }));
    expect(await screen.findByText("Arroz")).toBeTruthy();

    await act(async () => {
      fireEvent.press(screen.getByText("Arroz"));
    });

    expect(await screen.findByText("Editar Produto")).toBeTruthy();

    await act(async () => {
      fireEvent.press(screen.getByText("Salvar edição"));
    });

    expect(mockUpdate).toHaveBeenCalledWith(
      "arroz-1",
      expect.objectContaining({ name: "Arroz integral", quantity: 3 }),
    );

    mockUpdateStatus.mockImplementation(async () => {
      mockGetAll.mockResolvedValue([
        { ...arrozAtivo, status: "consumido" as const },
      ]);
      return arrozAtivo;
    });

    await act(async () => {
      fireEvent.press(screen.getByText("Consumir"));
    });

    await waitFor(() => {
      expect(mockUpdateStatus).toHaveBeenCalledWith("arroz-1", "consumido");
    });

    expect(await screen.findByText("Nenhum produto ativo")).toBeTruthy();
  });
});
