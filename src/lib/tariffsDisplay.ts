import type { Tariff } from "@/types/tariff";

/**
 * Подписи и цены как на макете (Figma). id подставляются из ответа API по индексу,
 * чтобы сохранить связь с сервисом; если записей меньше — используются локальные id.
 */
const MANUAL: Omit<Tariff, "id">[] = [
  {
    period: "Навсегда",
    text: "Без срока действия — всё включено, обновления и полный доступ без ограничений.",
    price: 5990,
    full_price: 10990,
    is_best: true,
  },
  {
    period: "3 месяца",
    text: "Оптимально, чтобы закрепить режим тренировок и получить устойчивый результат.",
    price: 2990,
    full_price: 5990,
    is_best: false,
  },
  {
    period: "1 месяц",
    text: "Полноценный доступ на месяц — успейте попробовать все возможности сервиса.",
    price: 1490,
    full_price: 2490,
    is_best: false,
  },
  {
    period: "1 неделя",
    text: "Чтобы просто начать",
    price: 149,
    full_price: 999,
    is_best: false,
  },
];

export function tariffsForDisplay(apiTariffs: Tariff[]): Tariff[] {
  return MANUAL.map((row, i) => ({
    ...row,
    id: apiTariffs[i]?.id ?? `local-tariff-${i}`,
  }));
}
