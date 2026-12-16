import { useFocusEffect } from "expo-router";
import { type EffectCallback, useEffect } from "react";

/**
 * Executa o efeito ao montar a tela e sempre que ela volta a receber foco.
 * Em testes de componente que substituem `expo-router` sem `useFocusEffect`,
 * mantém o comportamento de execução única na montagem para não quebrar
 * telas que não estão sendo avaliadas no contexto de navegação.
 */
export const useScreenFocusEffect = (effect: EffectCallback): void => {
  const useFocus = useFocusEffect ?? useEffect;
  useFocus(effect);
};
