/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * O Jest do projeto roda no ambiente nativo do jest-expo, que substitui o
 * `fetch` global por um polyfill do React Native sem acesso real à rede.
 * Antes de importar o SDK do Firebase, trocamos o fetch/Headers/Response pelo
 * `undici` (disponível como dependência transitiva) para que os testes de
 * integração consigam falar com o Firebase Emulator Suite.
 *
 * IMPORTANTE: este módulo precisa ser avaliado antes de `@/firebase/config`.
 * Por isso `helpers.ts` o importa como primeira dependência.
 */
const undici = require('undici');

const ambiente = globalThis as any;

ambiente.fetch = undici.fetch;
ambiente.Headers = undici.Headers;
ambiente.Response = undici.Response;
ambiente.Request = undici.Request;
ambiente.FormData = undici.FormData;
ambiente.File = undici.File;
ambiente.Blob = undici.Blob;

export {};
