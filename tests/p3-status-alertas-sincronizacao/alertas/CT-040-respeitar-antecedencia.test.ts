import { notificationsService } from '@/services/notificationsService';
import { dataRelativa, produto } from '../helpers';

const AGORA = new Date(2026, 11, 10, 12, 0, 0);

/**
 * O caso configura 3 dias de antecedência. No app real não existe um serviço
 * que carregue essa preferência para o processamento: `generate` usa o limite
 * fixo de 7 dias. As linhas de 5 e 4 dias devem falhar e documentam o defeito
 * de RN09 (a expectativa do plano é que a antecedência configurada seja
 * respeitada).
 */
const ANTECEDENCIA_CONFIGURADA = 3;

describe('CT-040 – Respeito à antecedência configurada (RN09)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(AGORA);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it.each([
    [5, false],
    [4, false],
    [3, true],
    [2, true],
    [1, true],
    [0, true],
  ])(
    'validade em %i dia(s) gera alerta = %s (antecedência configurada: 3 dias)',
    (dias, esperado) => {
      const alimento = produto({
        id: `ct040-${dias}`,
        name: `Alimento CT040 ${dias}`,
        expirationDate: dataRelativa(dias, AGORA),
        status: 'ativo',
      });

      const alertas = notificationsService.generate([alimento]);
      const gerouAlerta = alertas.length > 0;

      expect(gerouAlerta).toBe(esperado);
      if (esperado) {
        expect(dias).toBeLessThanOrEqual(ANTECEDENCIA_CONFIGURADA);
      }
    },
  );
});
