/// <reference types="jest" />
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  FavoritesService,
  favoritesService,
  getFavoritesStorageKey,
} from "@/services/favoritesService";

const USER_A = "usuario-a";
const USER_B = "usuario-b";
const KEY_A = "@ecomida:favorite-tips:usuario-a";
const KEY_B = "@ecomida:favorite-tips:usuario-b";
const LEGACY_KEY = "@ecomida_favorite_tips";

describe("CT-010 - Isolamento de favoritos por usuário", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("CT-010.1 armazena o favorito somente na chave da conta A", async () => {
    const updated = await favoritesService.toggleFavorite("1", USER_A);

    expect(updated).toEqual(["1"]);
    expect(getFavoritesStorageKey(USER_A)).toBe(KEY_A);
    expect(await AsyncStorage.getItem(KEY_A)).toBe(JSON.stringify(["1"]));
    expect(await AsyncStorage.getItem(KEY_B)).toBeNull();
    expect(await favoritesService.getFavorites(USER_A)).toEqual(["1"]);
  });

  it("CT-010.2 não expõe os favoritos da conta A para a conta B", async () => {
    await favoritesService.toggleFavorite("1", USER_A);

    expect(await favoritesService.getFavorites(USER_B)).toEqual([]);
    expect(await favoritesService.isFavorite("1", USER_B)).toBe(false);
  });

  it("CT-010.3 mantém listas independentes para contas diferentes", async () => {
    await favoritesService.toggleFavorite("1", USER_A);
    await favoritesService.toggleFavorite("2", USER_B);
    await favoritesService.toggleFavorite("3", USER_A);

    expect(await favoritesService.getFavorites(USER_A)).toEqual(["1", "3"]);
    expect(await favoritesService.getFavorites(USER_B)).toEqual(["2"]);
  });

  it("CT-010.4 preserva os favoritos da conta A ao retornar para ela", async () => {
    await favoritesService.toggleFavorite("1", USER_A);
    await favoritesService.toggleFavorite("2", USER_B);

    expect(await favoritesService.getFavorites(USER_A)).toEqual(["1"]);
    expect(await favoritesService.isFavorite("1", USER_A)).toBe(true);
  });

  it("CT-010.5 mantém os favoritos persistidos para uma nova instância do serviço", async () => {
    await favoritesService.toggleFavorite("1", USER_A);

    const restartedService = new FavoritesService();

    expect(await restartedService.getFavorites(USER_A)).toEqual(["1"]);
    expect(await restartedService.isFavorite("1", USER_A)).toBe(true);
  });

  it("CT-010.6 remove o favorito apenas da conta A e preserva o da conta B", async () => {
    await favoritesService.toggleFavorite("1", USER_A);
    await favoritesService.toggleFavorite("1", USER_B);

    await favoritesService.toggleFavorite("1", USER_A);

    expect(await favoritesService.getFavorites(USER_A)).toEqual([]);
    expect(await favoritesService.getFavorites(USER_B)).toEqual(["1"]);
  });

  it("CT-010.8 utiliza chaves individuais em leitura e escrita", async () => {
    const setItemSpy = jest.spyOn(AsyncStorage, "setItem");

    await favoritesService.toggleFavorite("1", USER_A);
    await favoritesService.toggleFavorite("2", USER_B);

    expect(setItemSpy).toHaveBeenCalledWith(KEY_A, JSON.stringify(["1"]));
    expect(setItemSpy).toHaveBeenCalledWith(KEY_B, JSON.stringify(["2"]));
    expect(await AsyncStorage.getAllKeys()).toEqual(
      expect.arrayContaining([KEY_A, KEY_B]),
    );
    expect(await AsyncStorage.getAllKeys()).not.toContain(LEGACY_KEY);
  });

  it("rejeita operações sem usuário autenticado", async () => {
    await expect(favoritesService.getFavorites("")).rejects.toThrow(
      "Usuário não autenticado",
    );
    await expect(favoritesService.toggleFavorite("1", "   ")).rejects.toThrow(
      "Usuário não autenticado",
    );
  });

  it("ignora e preserva a chave legada global", async () => {
    await AsyncStorage.setItem(LEGACY_KEY, JSON.stringify(["1"]));

    expect(await favoritesService.getFavorites(USER_A)).toEqual([]);
    expect(await favoritesService.getFavorites(USER_B)).toEqual([]);
    expect(await AsyncStorage.getItem(LEGACY_KEY)).toBe(JSON.stringify(["1"]));
  });

  it("trata JSON inválido no armazenamento sem quebrar a leitura", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});

    await AsyncStorage.setItem(KEY_A, "{invalido");
    expect(await favoritesService.getFavorites(USER_A)).toEqual([]);

    await AsyncStorage.setItem(KEY_A, JSON.stringify({ favorito: "1" }));
    expect(await favoritesService.getFavorites(USER_A)).toEqual([]);
    expect(warnSpy).toHaveBeenCalled();
  });

  it("trata falha de leitura no AsyncStorage retornando lista vazia", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    jest
      .spyOn(AsyncStorage, "getItem")
      .mockRejectedValueOnce(new Error("falha de leitura"));

    await expect(favoritesService.getFavorites(USER_A)).resolves.toEqual([]);
    expect(warnSpy).toHaveBeenCalled();
  });

  it("propaga erro de escrita sem gravar dados parciais", async () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    jest
      .spyOn(AsyncStorage, "setItem")
      .mockRejectedValueOnce(new Error("falha de escrita"));

    await expect(
      favoritesService.toggleFavorite("1", USER_A),
    ).rejects.toThrow("Não foi possível salvar os favoritos.");
    expect(await AsyncStorage.getItem(KEY_A)).toBeNull();
    expect(warnSpy).toHaveBeenCalled();
  });

  it("serializa operações simultâneas sem perder atualizações", async () => {
    await Promise.all([
      favoritesService.toggleFavorite("1", USER_A),
      favoritesService.toggleFavorite("2", USER_A),
      favoritesService.toggleFavorite("3", USER_A),
    ]);

    expect(await favoritesService.getFavorites(USER_A)).toEqual([
      "1",
      "2",
      "3",
    ]);
  });
});
