/// <reference types="jest" />
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { signInWithEmailAndPassword } from "firebase/auth";

import LoginScreen from "../../../app/login";

const mockReplace = jest.fn();

jest.mock("expo-router", () => ({
  router: {
    replace: (...args: unknown[]) => mockReplace(...args),
    push: jest.fn(),
  },
}));

jest.mock("@expo/vector-icons", () => ({ Feather: () => null }));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: unknown }) => children,
}));

jest.mock("@/firebase/config", () => ({ auth: {}, db: {} }));

jest.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: jest.fn(),
}));

jest.mock("firebase/firestore", () => ({}));

// A tela usa o authService real; apenas o Firebase é simulado
jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    signIn: (email: string, password: string) =>
      require("@/services/authService").authService.login(email, password),
    forgotPassword: jest.fn(),
  }),
}));

const mockSignIn = signInWithEmailAndPassword as jest.Mock;

async function entrar(email: string, senha: string) {
  await render(<LoginScreen />);
  await fireEvent.changeText(screen.getByPlaceholderText("Email"), email);
  await fireEvent.changeText(screen.getByPlaceholderText("Senha"), senha);
  // o primeiro "Entrar" é o título; o segundo é o botão
  await fireEvent.press(screen.getAllByText("Entrar")[1]);
}

beforeEach(() => jest.clearAllMocks());

describe("CT-005 - Login com credenciais válidas", () => {
  it("autentica e abre a tela principal", async () => {
    mockSignIn.mockResolvedValue({
      user: { uid: "uid-teste", email: "maria.teste@exemplo.com", metadata: {} },
    });

    await entrar("maria.teste@exemplo.com", "Teste@12345");

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/(tabs)/home"));
  });
});

describe.each([
  ["CT-006 - Senha incorreta", "maria.teste@exemplo.com", "SenhaIncorreta123"],
  ["CT-007 - Usuário não cadastrado", "inexistente@exemplo.com", "Teste@12345"],
])("%s", (_titulo, email, senha) => {
  it("nega o acesso e informa a falha", async () => {
    mockSignIn.mockRejectedValue({ code: "auth/invalid-credential" });

    await entrar(email, senha);

    expect(await screen.findByText(/Verifique suas credenciais/)).toBeTruthy();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
