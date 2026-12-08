import { notificationsService } from '@/services/notificationsService';
import { dataRelativa, produtoComStatus } from '../helpers';

const AGORA = new Date(2026, 11, 10, 12, 0, 0);

describe('CT-037 – Sem alerta para alimento descartado (RN01)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('não gera alerta quando o alimento está descartado', () => {
    const alimento = produtoComStatus('descartado', {
      id: 'descartado-ct037',
      name: 'Iogurte Descartado P3',
      expirationDate: dataRelativa(1, AGORA),
    });

    const alertas = notificationsService.generate([alimento]);

    expect(alertas).toHaveLength(0);
  });
});
