/// <reference types="jest" />
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { tipsData } from "@/data/tipsData";
import { favoritesService } from "@/services/favoritesService";
import TipsScreen from "../../../app/(tabs)/tips";
import TipDetailsScreen from "../../../app/tip-details";

const dica1 = tipsData[0];
const dica2 = tipsData[1];
const USER_A = "usuario-a";
const USER_B = "usuario-b";
const KEY_A = `@ecomida:favorite-tips:${USER_A}`;
const KEY_B = `@ecomida:favorite-tips:${USER_B}`;

let mockUser: { uid: string } | null = { uid: USER_A };
let mockTipId = dica1.id;

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: mockTipId }),
  useFocusEffect: (callback: () => void | (() => void)) =>
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("react").useEffect(callback, [callback]),
}));

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: unknown }) => children,
}));

jest.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: mockUser }),
}));

jest.mock("@/services/productsService", () => ({
  productsService: { getAll: async () => [] },
}));

jest.mock("@/services/notificationsService", () => ({
  notificationsService: { generate: () => [] },
}));

jest.mock("@/services/notificationSettingsService", () => ({
  notificationSettingsService: {
    getSettingsOrDefault: async () => ({
      alertsEnabled: true,
      daysBefore: 3,
      silentMode: false,
    }),
  },
}));

async function flushAsync() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function renderDetails() {
  await render(<TipDetailsScreen />);
  await screen.findByText(dica1.title);
}

async function favoritarNoDetalhe() {
  await renderDetails();
  await fireEvent.press(await screen.findByText("Favoritar"));
  await screen.findByText("Favorito");
}

beforeEach(async () => {
  mockUser = { uid: USER_A };
  mockTipId = dica1.id;
  await AsyncStorage.clear();
});

describe("CT-010 - Isolamento de favoritos entre contas", () => {
  it("CT-010.1 salva o favorito na chave da conta autenticada", async () => {
    await favoritarNoDetalhe();

    expect(await AsyncStorage.getItem(KEY_A)).toBe(JSON.stringify([dica1.id]));
    expect(await AsyncStorage.getItem(KEY_B)).toBeNull();
  });

  it("CT-010.2 não exibe o favorito da conta A na conta B", async () => {
    await favoritarNoDetalhe();
    await screen.unmount();

    mockUser = { uid: USER_B };
    await renderDetails();
    await flushAsync();

    expect(screen.getByText("Favoritar")).toBeTruthy();
    expect(screen.queryByText("Favorito")).toBeNull();
  });

  it("CT-010.3 mantém favoritos independentes entre as contas", async () => {
    await favoritarNoDetalhe();
    await screen.unmount();

    mockUser = { uid: USER_B };
    mockTipId = dica2.id;
    await render(<TipDetailsScreen />);
    await screen.findByText(dica2.title);
    await fireEvent.press(await screen.findByText("Favoritar"));
    await screen.findByText("Favorito");

    expect(await favoritesService.getFavorites(USER_A)).toEqual([dica1.id]);
    expect(await favoritesService.getFavorites(USER_B)).toEqual([dica2.id]);

    mockTipId = dica1.id;
    await screen.rerender(<TipDetailsScreen />);
    await flushAsync();
    expect(screen.getByText("Favoritar")).toBeTruthy();
  });

  it("CT-010.4 recupera os favoritos originais ao voltar para a conta A", async () => {
    await favoritarNoDetalhe();
    await screen.unmount();

    mockUser = { uid: USER_B };
    await renderDetails();
    await flushAsync();
    expect(screen.getByText("Favoritar")).toBeTruthy();
    await screen.unmount();

    mockUser = { uid: USER_A };
    await renderDetails();

    expect(await screen.findByText("Favorito")).toBeTruthy();
  });

  it("CT-010.5 mantém o favorito após fechar e reabrir a tela", async () => {
    await favoritarNoDetalhe();
    await screen.unmount();

    await renderDetails();

    expect(await screen.findByText("Favorito")).toBeTruthy();
  });

  it("CT-010.6 remove o favorito da conta A sem afetar a conta B", async () => {
    await favoritesService.toggleFavorite(dica1.id, USER_A);
    await favoritesService.toggleFavorite(dica1.id, USER_B);

    await renderDetails();
    await fireEvent.press(await screen.findByText("Favorito"));
    await screen.findByText("Favoritar");

    expect(await favoritesService.getFavorites(USER_A)).toEqual([]);
    expect(await favoritesService.getFavorites(USER_B)).toEqual([dica1.id]);

    await screen.unmount();
    mockUser = { uid: USER_B };
    await renderDetails();

    expect(await screen.findByText("Favorito")).toBeTruthy();
  });

  it("CT-010.7 não reutiliza o estado da conta anterior durante a troca de sessão", async () => {
    await favoritesService.toggleFavorite(dica1.id, USER_A);
    await renderDetails();
    await screen.findByText("Favorito");

    let resolveRead: (value: boolean) => void = () => {};
    const isFavoriteSpy = jest
      .spyOn(favoritesService, "isFavorite")
      .mockImplementationOnce(
        () =>
          new Promise<boolean>((resolve) => {
            resolveRead = resolve;
          }),
      );

    mockUser = { uid: USER_B };
    await screen.rerender(<TipDetailsScreen />);

    expect(screen.getByText("Favoritar")).toBeTruthy();
    expect(screen.queryByText("Favorito")).toBeNull();

    await act(async () => {
      resolveRead(false);
      await Promise.resolve();
    });
    isFavoriteSpy.mockRestore();

    expect(screen.getByText("Favoritar")).toBeTruthy();
  });

  it("CT-010.7 limpa o estado exibido no logout sem apagar o armazenamento", async () => {
    await favoritesService.toggleFavorite(dica1.id, USER_A);
    await renderDetails();
    await screen.findByText("Favorito");

    mockUser = null;
    await screen.rerender(<TipDetailsScreen />);
    await flushAsync();

    expect(screen.getByText("Favoritar")).toBeTruthy();
    expect(await AsyncStorage.getItem(KEY_A)).toBe(JSON.stringify([dica1.id]));
  });

  it("CT-010.8 usa chaves distintas por conta na leitura e escrita", async () => {
    await favoritesService.toggleFavorite(dica1.id, USER_A);
    await favoritesService.toggleFavorite(dica2.id, USER_B);

    expect(await AsyncStorage.getItem(KEY_A)).toBe(
      JSON.stringify([dica1.id]),
    );
    expect(await AsyncStorage.getItem(KEY_B)).toBe(
      JSON.stringify([dica2.id]),
    );
  });
});

describe("CT-010 - Filtro de favoritos na lista de dicas", () => {
  it("recarrega e isola os favoritos ao trocar de conta", async () => {
    await favoritesService.toggleFavorite(dica1.id, USER_A);
    await favoritesService.toggleFavorite(dica2.id, USER_B);

    await render(<TipsScreen />);
    await screen.findByText(dica1.title);

    await fireEvent.press(screen.getByLabelText("Filtrar favoritos"));
    await flushAsync();

    expect(screen.getByText(dica1.title)).toBeTruthy();
    expect(screen.queryByText(dica2.title)).toBeNull();

    mockUser = { uid: USER_B };
    await screen.rerender(<TipsScreen />);
    await flushAsync();

    // O filtro deve ser limpo ao trocar de conta, sem mostrar estado da conta A.
    expect(screen.getByText(dica1.title)).toBeTruthy();
    expect(screen.getByText(dica2.title)).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Filtrar favoritos"));
    await flushAsync();

    expect(screen.getByText(dica2.title)).toBeTruthy();
    expect(screen.queryByText(dica1.title)).toBeNull();
  });

  it("limpa o filtro no logout e preserva os favoritos salvos", async () => {
    await favoritesService.toggleFavorite(dica1.id, USER_A);

    await render(<TipsScreen />);
    await screen.findByText(dica1.title);
    await fireEvent.press(screen.getByLabelText("Filtrar favoritos"));
    await flushAsync();
    expect(screen.getByText(dica1.title)).toBeTruthy();

    mockUser = null;
    await screen.rerender(<TipsScreen />);
    await flushAsync();

    await fireEvent.press(screen.getByLabelText("Filtrar favoritos"));
    await flushAsync();

    expect(screen.getByText("Nenhuma dica encontrada")).toBeTruthy();
    expect(await AsyncStorage.getItem(KEY_A)).toBe(
      JSON.stringify([dica1.id]),
    );
  });
});
