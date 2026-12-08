import { notificationsService } from '@/services/notificationsService';
import { dataRelativa, produto } from '../helpers';

// Hora fixa apenas via fake timers: evita que a diferença em dias mude perto
// da meia-noite e mantém o teste independente da data real de execução.
const AGORA = new Date(2026, 11, 10, 12, 0, 0);

describe('CT-035 – Alerta de alimento próximo ao vencimento (RF12)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('gera um alerta para alimento ativo que vence dentro do período', () => {
    const alimento = produto({
      id: 'alerta-ct035',
      name: 'Iogurte QA P3',
      expirationDate: dataRelativa(2, AGORA),
      status: 'ativo',
    });

    const alertas = notificationsService.generate([alimento]);

    expect(alertas).toHaveLength(1);
    expect(alertas[0]).toMatchObject({
      id: 'alerta-ct035',
      productName: 'Iogurte QA P3',
      type: 'warning',
    });
    expect(alertas[0].message).toMatch(/Vence em 2 dia/);
  });
});
