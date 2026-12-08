import '../network-setup';
import { productsService } from '@/services/productsService';
import {
  criarProdutoDTO,
  emailUnico,
  finalizarFirebase,
  lerDocumentoEmulador,
  limparDadosDoUsuario,
  limparProdutosDoUsuario,
  prepararUsuario,
} from '../helpers';

jest.setTimeout(30000);

const email = emailUnico('ct032');
let uid = '';

describe('CT-032 – Alterar de ativo para descartado (RN02)', () => {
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

  it('descartado não permanece ativo e fica persistido no emulador', async () => {
    const criado = await productsService.create(
      criarProdutoDTO({ name: 'Arroz QA P3 CT032', quantity: 2 }),
    );
    expect(criado.status).toBe('ativo');

    const atualizado = await productsService.updateStatus(
      criado.id,
      'descartado',
    );

    // Regra RN02 no retorno do serviço (neste app o status é um único campo).
    expect(atualizado?.status).toBe('descartado');
    expect(atualizado?.status).not.toBe('ativo');
    expect((atualizado as any).ativo).toBeUndefined();
    expect((atualizado as any).consumido).toBeUndefined();

    const noApp = (await productsService.getAll()).find(
      (item) => item.id === criado.id,
    );
    expect(noApp?.status).toBe('descartado');

    const direto = await lerDocumentoEmulador('foods', criado.id);
    expect(direto).toMatchObject({
      name: 'Arroz QA P3 CT032',
      status: 'descartado',
      userId: uid,
    });
    expect(direto?.ativo).toBeUndefined();
    expect(direto?.consumido).toBeUndefined();
  });
});
