import { notificationsService } from '@/services/notificationsService';
import { dataRelativa, produto } from '../helpers';

const AGORA = new Date(2026, 11, 10, 12, 0, 0);

describe('BUG-P3-01 – Geração de alertas respeita a antecedência configurada', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('usa 5 dias de antecedência nos limites da regra', () => {
    const produtos = [
      produto({ id: 'dia-6', expirationDate: dataRelativa(6, AGORA) }),
      produto({ id: 'dia-5', expirationDate: dataRelativa(5, AGORA) }),
      produto({ id: 'dia-4', expirationDate: dataRelativa(4, AGORA) }),
      produto({ id: 'dia-1', expirationDate: dataRelativa(1, AGORA) }),
      produto({ id: 'hoje', expirationDate: dataRelativa(0, AGORA) }),
      produto({ id: 'vencido', expirationDate: dataRelativa(-1, AGORA) }),
    ];

    const alertas = notificationsService.generate(produtos, {
      alertsEnabled: true,
      daysBefore: 5,
      silentMode: false,
    });

    expect(alertas.map((alerta) => alerta.id)).toEqual([
      'dia-5',
      'dia-4',
      'dia-1',
      'hoje',
      'vencido',
    ]);
    expect(alertas.find((alerta) => alerta.id === 'dia-5')?.type).toBe(
      'warning',
    );
    expect(alertas.find((alerta) => alerta.id === 'hoje')?.type).toBe(
      'today',
    );
    expect(alertas.find((alerta) => alerta.id === 'vencido')?.type).toBe(
      'expired',
    );
  });

  it('mantém o padrão de 3 dias quando a configuração não é informada', () => {
    const produtos = [
      produto({ id: 'dia-4', expirationDate: dataRelativa(4, AGORA) }),
      produto({ id: 'dia-3', expirationDate: dataRelativa(3, AGORA) }),
    ];

    const alertas = notificationsService.generate(produtos);

    expect(alertas.map((alerta) => alerta.id)).toEqual(['dia-3']);
  });

  it('não gera alertas quando a configuração está desativada', () => {
    const produtos = [
      produto({ id: 'dia-2', expirationDate: dataRelativa(2, AGORA) }),
    ];

    const alertas = notificationsService.generate(produtos, {
      alertsEnabled: false,
      daysBefore: 5,
      silentMode: false,
    });

    expect(alertas).toHaveLength(0);
  });
});
