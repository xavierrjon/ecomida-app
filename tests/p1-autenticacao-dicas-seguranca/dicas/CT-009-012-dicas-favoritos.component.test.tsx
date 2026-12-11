/// <reference types="jest" />
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { tipsData } from "@/data/tipsData";
import TipsScreen from "../../../app/(tabs)/tips";
import TipDetailsScreen from "../../../app/tip-details";

const dica = tipsData[0];
let mockUser = { uid: "usuario-a" };

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({
    id: require("@/data/tipsData").tipsData[0].id,
  }),
  useFocusEffect: (callback: () => void) =>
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

async function favoritar() {
  await render(<TipDetailsScreen />);
  await fireEvent.press(await screen.findByText("Favoritar"));
  await screen.findByText("Favorito");
}

beforeEach(async () => {
  mockUser = { uid: "usuario-a" };
  await AsyncStorage.clear();
});

describe("CT-009 - Visualização das dicas", () => {
  it("apresenta as dicas disponíveis", async () => {
    await render(<TipsScreen />);

    expect(await screen.findByText(dica.title)).toBeTruthy();
  });
});

describe("CT-010 - Favoritar uma dica", () => {
  it("marca a dica como favorita", async () => {
    await favoritar();

    expect(screen.getByText("Favorito")).toBeTruthy();
  });

  it("associa o favorito somente à conta que favoritou (RN07)", async () => {
    await favoritar();
    await screen.unmount();

    mockUser = { uid: "usuario-b" };
    await render(<TipDetailsScreen />);
    await screen.findByText(dica.title);
    // espera a leitura dos favoritos terminar antes de verificar
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

    expect(screen.getByText("Favoritar")).toBeTruthy();
  });
});

describe("CT-011 - Remover dos favoritos", () => {
  it("remove a marcação", async () => {
    await favoritar();
    await fireEvent.press(screen.getByText("Favorito"));

    expect(await screen.findByText("Favoritar")).toBeTruthy();
  });
});

describe("CT-012 - Favorito entre sessões", () => {
  it("continua marcado ao abrir a tela novamente", async () => {
    await favoritar();
    await screen.unmount();

    await render(<TipDetailsScreen />);

    expect(await screen.findByText("Favorito")).toBeTruthy();
  });
});
