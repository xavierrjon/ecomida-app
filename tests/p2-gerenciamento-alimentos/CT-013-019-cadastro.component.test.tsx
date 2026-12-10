/// <reference types="jest" />
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import AddProductModal from "@/components/home/AddProductModal";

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
        testID: "confirm-date",
        onPress: () => onChange(null, mockSelectedDate),
      },
      React.createElement(Text, null, "Confirmar data"),
    );
  };
});

const validDate = new Date(2026, 11, 20, 12);

function fakeDateWithText(text: string): Date {
  return {
    toLocaleDateString: () => text,
  } as unknown as Date;
}

async function preencherFormulario(
  name = "Arroz",
  quantity = "2",
  date = validDate,
) {
  mockSelectedDate = date;

  await act(async () => {
    fireEvent.changeText(
      await screen.findByPlaceholderText("Ex: Arroz, Leite..."),
      name,
    );
  });

  await act(async () => {
    fireEvent.press(screen.getByText("Selecione uma categoria"));
  });

  await act(async () => {
    fireEvent.press(await screen.findByText("Bebida"));
  });

  await act(async () => {
    fireEvent.press(screen.getByText("Selecionar data"));
  });

  await act(async () => {
    fireEvent.press(await screen.findByTestId("confirm-date"));
  });

  await waitFor(() => {
    expect(screen.queryByTestId("confirm-date")).toBeNull();
  });

  await act(async () => {
    fireEvent.changeText(
      await screen.findByPlaceholderText("Ex: 2"),
      quantity,
    );
  });

  await act(async () => {
    fireEvent.press(screen.getByText("Selecione uma unidade"));
  });

  await act(async () => {
    fireEvent.press(await screen.findByText("Unidade"));
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSelectedDate = validDate;
  (global as typeof globalThis & { alert: jest.Mock }).alert = jest.fn();
});

afterEach(() => {
  cleanup();
});

describe("CT-013 - Cadastro de alimento com dados válidos", () => {
  it("cadastra o alimento e entrega os dados válidos", async () => {
    const onSave = jest.fn();
    const onClose = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={onClose} />,
    );

    await preencherFormulario("Arroz", "2");
    fireEvent.press(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        name: "Arroz",
        category: "Bebida",
        quantity: 2,
        unit: "Unidade",
        expirationDate: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
      });
    });
    expect(onClose).toHaveBeenCalled();
  });
});

describe("CT-014 - Cadastro de alimento sem nome", () => {
  it("impede o cadastro e informa que o nome é obrigatório", async () => {
    const onSave = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={jest.fn()} />,
    );

    await preencherFormulario("", "1");
    fireEvent.press(screen.getByText("Salvar"));

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith("Informe o nome do alimento");
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-015 - Cadastro com data inexistente", () => {
  it("impede o cadastro de 31/02/2026", async () => {
    const onSave = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={jest.fn()} />,
    );

    await preencherFormulario("Leite", "1", fakeDateWithText("31/02/2026"));
    fireEvent.press(screen.getByText("Salvar"));

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith(expect.stringMatching(/data/i));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-016 - Cadastro com formato de data inválido", () => {
  it("impede o cadastro de 2026/20/12", async () => {
    const onSave = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={jest.fn()} />,
    );

    await preencherFormulario("Leite", "1", fakeDateWithText("2026/20/12"));
    fireEvent.press(screen.getByText("Salvar"));

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith(expect.stringMatching(/data|formato/i));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-017 - Cadastro com quantidade igual a zero", () => {
  it("impede o cadastro com quantidade zero", async () => {
    const onSave = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={jest.fn()} />,
    );

    await preencherFormulario("Arroz", "0");
    fireEvent.press(screen.getByText("Salvar"));

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith(expect.stringMatching(/quantidade.*maior.*zero/i));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-018 - Cadastro com quantidade negativa", () => {
  it("impede o cadastro com quantidade -1", async () => {
    const onSave = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={jest.fn()} />,
    );

    await preencherFormulario("Arroz", "-1");
    fireEvent.press(screen.getByText("Salvar"));

    expect((global as typeof globalThis & { alert: jest.Mock }).alert)
      .toHaveBeenCalledWith(expect.stringMatching(/quantidade.*maior.*zero/i));
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe("CT-019 - Cadastro com quantidade mínima válida", () => {
  it("cadastra o alimento com quantidade igual a 1", async () => {
    const onSave = jest.fn();

    await render(
      <AddProductModal visible onSave={onSave} onClose={jest.fn()} />,
    );

    await preencherFormulario("Leite", "1");
    fireEvent.press(screen.getByText("Salvar"));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Leite",
          quantity: 1,
          category: "Bebida",
          unit: "Unidade",
        }),
      );
    });
  });
});
