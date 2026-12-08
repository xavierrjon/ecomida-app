import '../network-setup';
import { productsService } from '@/services/productsService';
import {
  criarProdutoDTO,
  dataRelativa,
  emailUnico,
  finalizarFirebase,
  lerDocumentoEmulador,
  limparDadosDoUsuario,
  limparProdutosDoUsuario,
  prepararUsuario,
} from '../helpers';

jest.setTimeout(30000);

const email = emailUnico('ct056');
let uid = '';

describe('CT-056 – Sincronizar alimento criado (RNF07)', () => {
  beforeAll(async () => {
    uid = await prepararUsuario(email);
  });

  beforeEach(async () => {
    await limparProdutosDoUsuario(uid);
  });

  afterAll(async () => {
    if (uid) await limparDadosDoUsuario(uid);
    await finalizarFirebase();
  });

  it('o alimento exibido pelo app corresponde ao documento do emulador', async () => {
    const criado = await productsService.create(
      criarProdutoDTO({
        name: 'Queijo QA P3 CT056',
        quantity: 2,
        expirationDate: dataRelativa(4),
      }),
    );

    const exibidos = await productsService.getAll();
    expect(exibidos).toHaveLength(1);
    const noApp = exibidos[0];
    const direto = await lerDocumentoEmulador('foods', criado.id);

    expect(noApp).toMatchObject({
      name: 'Queijo QA P3 CT056',
      quantity: 2,
      status: 'ativo',
    });
    expect(direto).not.toBeNull();
    expect(direto).toMatchObject({
      name: noApp.name,
      category: noApp.category,
      quantity: noApp.quantity,
      unit: noApp.unit,
      expirationDate: noApp.expirationDate,
      status: noApp.status,
      userId: uid,
    });

    // Sem duplicidade: o mesmo alimento aparece uma única vez no app.
    expect(exibidos.filter((item) => item.id === criado.id)).toHaveLength(1);
  });
});
