/**
 * @jest-environment node
 */
/// <reference types="jest" />
// Requer os emuladores ligados (npm run emulators)
/**
 * @jest-environment node
 */
/// <reference types="node" />
import http from "node:http";

const DOCS = "/v1/projects/demo-ecomida/databases/(default)/documents";

function chamar(port: number, method: string, path: string, body?: object, token?: string) {
  return new Promise<{ status: number; data: any }>((resolve, reject) => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request({ host: "127.0.0.1", port, method, path, headers }, (res) => {
      let texto = "";
      res.on("data", (parte) => (texto += parte));
      res.on("end", () =>
        resolve({ status: res.statusCode ?? 0, data: texto ? JSON.parse(texto) : null }),
      );
    });
    req.on("error", reject);
    req.end(body ? JSON.stringify(body) : undefined);
  });
}

async function criarUsuario(nome: string) {
  const { data } = await chamar(9099, "POST", "/identitytoolkit.googleapis.com/v1/accounts:signUp?key=teste", {
    email: `${nome}.${Date.now()}@exemplo.com`,
    password: "Teste@12345",
    returnSecureToken: true,
  });
  return { uid: data.localId as string, token: data.idToken as string };
}

const texto = (valor: string) => ({ stringValue: valor });

describe("CT-051 - Usuário A não acessa dados do usuário B", () => {
  let a: { uid: string; token: string };
  let b: { uid: string; token: string };
  const alimento = `ct051-${Date.now()}`;

  beforeAll(async () => {
    a = await criarUsuario("usuario.a");
    b = await criarUsuario("usuario.b");

    const food = await chamar(8080, "POST", `${DOCS}/foods?documentId=${alimento}`,
      { fields: { userId: texto(b.uid), name: texto("Leite de B") } }, b.token);
    const perfil = await chamar(8080, "POST", `${DOCS}/users?documentId=${b.uid}`,
      { fields: { name: texto("Usuário B") } }, b.token);

    // o dono precisa conseguir gravar, senão o teste não prova nada
    expect([food.status, perfil.status]).toEqual([200, 200]);
  });

  it("não lê o alimento de B", async () => {
    const r = await chamar(8080, "GET", `${DOCS}/foods/${alimento}`, undefined, a.token);
    expect(r.status).toBe(403);
  });

  it("não lista os alimentos de B", async () => {
    const r = await chamar(8080, "POST", `${DOCS}:runQuery`, {
      structuredQuery: {
        from: [{ collectionId: "foods" }],
        where: { fieldFilter: { field: { fieldPath: "userId" }, op: "EQUAL", value: texto(b.uid) } },
      },
    }, a.token);
    expect(r.status).toBe(403);
  });

  it("não altera o alimento de B", async () => {
    const r = await chamar(8080, "PATCH", `${DOCS}/foods/${alimento}?updateMask.fieldPaths=name`,
      { fields: { name: texto("Alterado por A") } }, a.token);
    expect(r.status).toBe(403);
  });

  it("não exclui o alimento de B", async () => {
    const r = await chamar(8080, "DELETE", `${DOCS}/foods/${alimento}`, undefined, a.token);
    expect(r.status).toBe(403);
  });

  it("não lê o perfil de B", async () => {
    const r = await chamar(8080, "GET", `${DOCS}/users/${b.uid}`, undefined, a.token);
    expect(r.status).toBe(403);
  });
});
