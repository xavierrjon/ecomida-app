/**
 * CT-031 – Apenas um status ativo por vez (RN02).
 *
 * O app não possui uma função de domínio separada para trocar o status: a
 * regra é implementada por `productsService.updateStatus`, que grava um único
 * campo `status`. Este teste unitário isola o serviço com um Firestore em
 * memória e confirma que a atualização substitui o status anterior em vez de
 * manter dois estados verdadeiros ao mesmo tempo.
 */
const mockEstado: Record<string, any> = {};

jest.mock('@/firebase/config', () => ({
  auth: { currentUser: { uid: 'uid-p3' } },
  db: {},
}));

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(() => ({})),
  deleteDoc: jest.fn(),
  doc: jest.fn((_db: unknown, _colecao: string, id: string) => ({ id })),
  getDoc: jest.fn(async (ref: { id: string }) => {
    const dados = mockEstado[ref.id];
    return {
      exists: () => Boolean(dados),
      data: () => dados,
    };
  }),
  getDocs: jest.fn(async () => ({ docs: [] })),
  orderBy: jest.fn(),
  query: jest.fn(),
  serverTimestamp: jest.fn(() => new Date()),
  updateDoc: jest.fn(async (ref: { id: string }, dados: Record<string, any>) => {
    mockEstado[ref.id] = { ...mockEstado[ref.id], ...dados };
  }),
  where: jest.fn(),
}));

import { productsService } from '@/services/productsService';
import { updateDoc } from 'firebase/firestore';

describe('CT-031 – Apenas um status ativo por vez (RN02)', () => {
  beforeEach(() => {
    mockEstado['produto-ct031'] = {
      name: 'Iogurte QA P3',
      category: 'Laticínio',
      quantity: 1,
      unit: 'Unidade',
      expirationDate: '31/12/2026',
      status: 'ativo',
      userId: 'uid-p3',
    };
  });

  it('consumido substitui ativo e não mantém dois estados simultâneos', async () => {
    const atualizado = await productsService.updateStatus(
      'produto-ct031',
      'consumido',
    );

    expect(atualizado?.status).toBe('consumido');
    expect(atualizado?.status).not.toBe('ativo');
    expect((atualizado as any).ativo).toBeUndefined();
    expect((atualizado as any).consumido).toBeUndefined();

    expect(updateDoc).toHaveBeenCalledWith(expect.anything(), {
      status: 'consumido',
    });

    const salvo = mockEstado['produto-ct031'];
    expect(salvo.status).toBe('consumido');
    const camposDeStatus = Object.keys(salvo).filter((campo) =>
      ['status', 'ativo', 'consumido', 'descartado'].includes(campo),
    );
    expect(camposDeStatus).toEqual(['status']);
  });
});
