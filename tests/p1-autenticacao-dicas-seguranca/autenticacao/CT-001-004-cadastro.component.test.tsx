/// <reference types="jest" />
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";

import RegisterScreen from "../../../app/register";

const mockReplace = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
    push: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock("@expo/vector-icons", () => ({ Feather: () => null }));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: unknown }) => children,
}));

jest.mock("@/firebase/config", () => ({ auth: {}, db: {} }));

jest.mock("firebase/auth", () => ({
  createUserWithEmailAndPassword: jest.fn(),
  updateProfile: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({
  doc: jest.fn(),
  setDoc: jest.fn(),
  updateDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}));

// A tela usa o authService real; apenas o Firebase é simulado
jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    signUp: (name: string, email: string, password: string) =>
      require("@/services/authService").authService.register(name, email, password),
  }),
}));

const mockCreateUser = createUserWithEmailAndPassword as jest.Mock;

async function cadastrar(nome: string, email: string, senha = "Teste@12345") {
  await render(<RegisterScreen />);
  await fireEvent.changeText(screen.getByPlaceholderText("Nome completo"), nome);
  await fireEvent.changeText(screen.getByPlaceholderText("Email"), email);
  await fireEvent.changeText(screen.getByPlaceholderText("Senha"), senha);
  await fireEvent.changeText(screen.getByPlaceholderText("Confirmar senha"), senha);
  await fireEvent.press(screen.getByText("Cadastrar"));
}

beforeEach(() => {
  jest.clearAllMocks();
  mockCreateUser.mockResolvedValue({ user: { uid: "uid-teste" } });
});

describe("CT-001 - Cadastro com dados válidos", () => {
  it("cria a conta e abre a tela principal", async () => {
    await cadastrar("Maria da Silva", "maria.teste2@exemplo.com");

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/(tabs)/home"));
    expect(mockCreateUser).toHaveBeenCalledWith(
      expect.anything(),
      "maria.teste2@exemplo.com",
      "Teste@12345",
    );
  });

  it("informa que o cadastro foi realizado", async () => {
    await cadastrar("Maria da Silva", "maria.teste2@exemplo.com");

    expect(
      await screen.findByText(/sucesso|cadastro (foi )?realizado/i),
    ).toBeTruthy();
  });
});

describe("CT-002 - Campo obrigatório vazio", () => {
  it("não cria a conta sem o nome", async () => {
    await cadastrar("", "maria.teste3@exemplo.com");

    expect(screen.getByText(/Informe seu nome/)).toBeTruthy();
    expect(mockCreateUser).not.toHaveBeenCalled();
  });
});

describe("CT-003 - E-mail em formato inválido", () => {
  it("mostra o erro e não avança", async () => {
    // "usuario@" passa pela validação da tela; quem rejeita é o Firebase
    mockCreateUser.mockRejectedValue({ code: "auth/invalid-email" });

    await cadastrar("Maria da Silva", "usuario@");

    expect(await screen.findByText(/E-mail inválido/)).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});

describe("CT-004 - E-mail já existente", () => {
  it("informa que o e-mail já está cadastrado", async () => {
    mockCreateUser.mockRejectedValue({ code: "auth/email-already-in-use" });

    await cadastrar("Maria da Silva", "usuario.existente@exemplo.com");

    expect(await screen.findByText(/já está cadastrado/)).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
