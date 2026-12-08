import { notificationsService } from '@/services/notificationsService';
import { dataRelativa, produtoComStatus } from '../helpers';

const AGORA = new Date(2026, 11, 10, 12, 0, 0);

describe('CT-036 – Sem alerta para alimento consumido (RN01)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('não gera alerta quando o alimento está consumido', () => {
    const alimento = produtoComStatus('consumido', {
      id: 'consumido-ct036',
      name: 'Iogurte Consumido P3',
      expirationDate: dataRelativa(1, AGORA),
    });

    const alertas = notificationsService.generate([alimento]);

    expect(alertas).toHaveLength(0);
  });
});
