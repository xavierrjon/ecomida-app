import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY_PREFIX = "@ecomida:favorite-tips:";

export const getFavoritesStorageKey = (userId: string): string =>
  `${STORAGE_KEY_PREFIX}${userId}`;

export class FavoritesService {
  private writeQueues = new Map<string, Promise<void>>();

  private resolveUserId(userId: string): string {
    const normalizedUserId = userId?.trim();
    if (!normalizedUserId) {
      throw new Error("Usuário não autenticado");
    }
    return normalizedUserId;
  }

  private enqueueWrite<T>(userId: string, task: () => Promise<T>): Promise<T> {
    const previous = this.writeQueues.get(userId) ?? Promise.resolve();
    const result = previous.catch(() => undefined).then(task);
    const queueTail = result.then(
      () => undefined,
      () => undefined,
    );

    this.writeQueues.set(userId, queueTail);
    void queueTail.then(() => {
      if (this.writeQueues.get(userId) === queueTail) {
        this.writeQueues.delete(userId);
      }
    });

    return result;
  }

  async getFavorites(userId: string): Promise<string[]> {
    const resolvedUserId = this.resolveUserId(userId);
    const storageKey = getFavoritesStorageKey(resolvedUserId);

    try {
      const data = await AsyncStorage.getItem(storageKey);
      if (!data) return [];

      const parsed: unknown = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];

      return parsed.filter((item): item is string => typeof item === "string");
    } catch (error) {
      console.warn("Não foi possível ler os favoritos do usuário:", error);
      return [];
    }
  }

  async isFavorite(id: string, userId: string): Promise<boolean> {
    const favorites = await this.getFavorites(userId);
    return favorites.includes(id);
  }

  async toggleFavorite(id: string, userId: string): Promise<string[]> {
    const resolvedUserId = this.resolveUserId(userId);
    const storageKey = getFavoritesStorageKey(resolvedUserId);

    return this.enqueueWrite(resolvedUserId, async () => {
      const favorites = await this.getFavorites(resolvedUserId);
      const exists = favorites.includes(id);
      const updated = exists
        ? favorites.filter((item) => item !== id)
        : [...favorites, id];

      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (error) {
        console.warn("Não foi possível salvar os favoritos do usuário:", error);
        throw new Error("Não foi possível salvar os favoritos.");
      }

      return updated;
    });
  }
}

export const favoritesService = new FavoritesService();
