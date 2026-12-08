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

const email = emailUnico('ct057');
let uid = '';

describe('CT-057 – Sincronizar alteração realizada (RNF07)', () => {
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

  it('a alteração feita no app é a mesma lida do emulador, sem duplicar', async () => {
    const criado = await productsService.create(
      criarProdutoDTO({
        name: 'Arroz QA P3 CT057',
        quantity: 1,
        expirationDate: dataRelativa(6),
      }),
    );

    await productsService.update(criado.id, {
      name: 'Arroz Integral QA P3 CT057',
      quantity: 3,
    });

    const exibidos = await productsService.getAll();
    const noApp = exibidos.find((item) => item.id === criado.id);
    const direto = await lerDocumentoEmulador('foods', criado.id);

    expect(noApp).toMatchObject({
      name: 'Arroz Integral QA P3 CT057',
      quantity: 3,
      status: 'ativo',
    });
    expect(direto).not.toBeNull();
    expect(direto).toMatchObject({
      name: noApp?.name,
      quantity: noApp?.quantity,
      expirationDate: noApp?.expirationDate,
      status: noApp?.status,
      userId: uid,
    });

    // A edição atualiza o mesmo documento; não deve criar uma segunda cópia.
    expect(exibidos).toHaveLength(1);
    expect(exibidos.filter((item) => item.name.includes('CT057'))).toHaveLength(
      1,
    );
  });
});
