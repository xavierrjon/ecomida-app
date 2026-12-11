/// <reference types="jest" />
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React, { useState } from "react";

import EditProductModal from "@/components/home/EditProductModal";
import { Product } from "@/types/product";

let mockSelectedDate: Date;

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock("@react-native-community/datetimepicker", () => {
  const React = require("react");
  const { Pressable, Text } = require("react-native");

  return function MockDateTimePicker({ onChange }: {
    onChange: (event: unknown, date?: Date) => void;
  }) {
    return React.createElement(
      Pressable,
      {
        testID: "confirm-edit-date",
        onPress: () => onChange(null, mockSelectedDate),
      },
      React.createElement(Text, null, "Confirmar nova data"),
    );
  };
});

const arrozOriginal: Product = {
  id: "arroz-1",
  name: "Arroz",
  category: "Outros",
  quantity: 2,
  unit: "Unidade",
  expirationDate: "20/12/2026",
  status: "ativo",
};

const leiteOriginal: Product = {
  id: "leite-1",
  name: "Leite",
  category: "Laticínio",
  quantity: 1,
  unit: "Litro",
  expirationDate: "20/12/2026",
  status: "ativo",
};

function dateWithText(text: string): Date {
  return {
    toLocaleDateString: () => text,
  } as unknown as Date;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSelectedDate = new Date(2026, 11, 25, 12);
  (global as typeof globalThis & { alert: jest.Mock }).alert = jest.fn();
});

afterEach(() => {
  cleanup();
});

describe("CT-024 - Editar informações de alimento", () => {
  it("salva nome, validade e quantidade atualizados", async () => {
    const onSave = jest.fn();

    await render(
      <EditProductModal
        visible
        product={arrozOriginal}
        onClose={jest.fn()}
        onSave={onSave}
        onDelete={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.changeText(await screen.findByPlaceholderText("Nome"), "Arroz integral");
    });

    await act(async () => {
      fireEvent.changeText(await screen.findByPlaceholderText("Quantidade"), "3");
    });

    await act(async () => {
      fireEvent.press(screen.getByText("20/12/2026"));
    });

    mockSelectedDate = dateWithText("25/12/2026");
    await act(async () => {
      fireEvent.press(await screen.findByTestId("confirm-edit-date"));
    });

    await act(async () => {
      fireEvent.press(screen.getByText("Salvar Alterações"));
    });

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith("arroz-1", {
        name: "Arroz integral",
        category: "Outros",
        quantity: 3,
        unit: "Unidade",
        expirationDate: "25/12/2026",
      });
    });
  });
});

describe("CT-025 - Alterar validade para uma data inválida", () => {
  it("rejeita 31/02/2026 e não salva", async () => {
    const onSave = jest.fn();

    await render(
      <EditProductModal
        visible
        product={leiteOriginal}
        onClose={jest.fn()}
        onSave={onSave}
        onDelete={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(screen.getByText("20/12/2026"));
    });

    mockSelectedDate = dateWithText("31/02/2026");
    await act(async () => {
      fireEvent.press(await screen.findByTestId("confirm-edit-date"));
    });

    await act(async () => {
      fireEvent.press(screen.getByText("Salvar Alterações"));
    });

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith(expect.stringMatching(/data/i));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-026 - Alterar quantidade para zero", () => {
  it("rejeita quantidade zero e não salva", async () => {
    const onSave = jest.fn();

    await render(
      <EditProductModal
        visible
        product={arrozOriginal}
        onClose={jest.fn()}
        onSave={onSave}
        onDelete={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.changeText(await screen.findByPlaceholderText("Quantidade"), "0");
    });

    await act(async () => {
      fireEvent.press(screen.getByText("Salvar Alterações"));
    });

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith(expect.stringMatching(/quantidade.*maior.*zero/i));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-027 - Excluir alimento cadastrado", () => {
  it("abre a confirmação e chama a exclusão após confirmar", async () => {
    const onDelete = jest.fn();

    await render(
      <EditProductModal
        visible
        product={arrozOriginal}
        onClose={jest.fn()}
        onSave={jest.fn()}
        onDelete={onDelete}
      />,
    );

    await act(async () => {
      fireEvent.press(screen.getAllByText("Excluir Produto")[0]);
    });

    expect(await screen.findByText("Tem certeza que deseja excluir este produto?")).toBeTruthy();

    await act(async () => {
      fireEvent.press(screen.getByText("Excluir"));
    });

    expect(onDelete).toHaveBeenCalledWith("arroz-1");
  });
});

describe("CT-028 - Confirmar que alimento excluído não aparece", () => {
  it("remove o alimento da listagem após a exclusão", async () => {
    function ListagemComEdicao() {
      const [product, setProduct] = useState<Product | null>(arrozOriginal);

      return (
        <>
          {product && <EditProductModal
            visible
            product={product}
            onClose={() => setProduct(null)}
            onSave={jest.fn()}
            onDelete={() => setProduct(null)}
          />}
          {!product && React.createElement(require("react-native").Text, null, "Nenhum produto ativo")}
        </>
      );
    }

    await render(<ListagemComEdicao />);

    await act(async () => {
      fireEvent.press(screen.getAllByText("Excluir Produto")[0]);
    });

    await act(async () => {
      fireEvent.press(await screen.findByText("Excluir"));
    });

    expect(await screen.findByText("Nenhum produto ativo")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Nome")).toBeNull();
  });
});
