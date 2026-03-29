"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Tariff } from "@/types/tariff";
import { discountPercent } from "@/lib/discount";
import { tariffsForDisplay } from "@/lib/tariffsDisplay";

const PROMO_SECONDS = 120;
const URGENT_THRESHOLD = 30;

/** Фото атлета (Unsplash). */
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1583454156664-23a63d8edc97?w=720&q=85&auto=format&fit=crop";

function formatMMSS(total: number): string {
  const s = Math.max(0, Math.floor(total));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function defaultSelectedId(tariffs: Tariff[]): string | null {
  const best = tariffs.find((t) => t.is_best);
  return best?.id ?? tariffs[0]?.id ?? null;
}

type Props = {
  initialTariffs: Tariff[];
};

export function TariffsClient({ initialTariffs }: Props) {
  const [tariffs, setTariffs] = useState<Tariff[]>(() =>
    tariffsForDisplay(initialTariffs),
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(() =>
    defaultSelectedId(tariffsForDisplay(initialTariffs)),
  );
  const [accepted, setAccepted] = useState(false);
  const [showCheckboxError, setShowCheckboxError] = useState(false);

  const [remaining, setRemaining] = useState(PROMO_SECONDS);
  const [promoEnded, setPromoEnded] = useState(false);

  const { featuredTariff, otherTariffs } = useMemo(() => {
    const best = tariffs.find((t) => t.is_best);
    const featured = best ?? tariffs[0] ?? null;
    const others = featured
      ? tariffs.filter((t) => t.id !== featured.id)
      : [];
    return { featuredTariff: featured, otherTariffs: others };
  }, [tariffs]);

  useEffect(() => {
    if (initialTariffs.length) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/tariffs");
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Ошибка загрузки");
        const list: Tariff[] = Array.isArray(data) ? data : [];
        if (cancelled) return;
        const merged = tariffsForDisplay(list);
        setTariffs(merged);
        setSelectedId(defaultSelectedId(merged));
        setLoadError(null);
      } catch (e) {
        if (!cancelled)
          setLoadError(
            e instanceof Error ? e.message : "Не удалось загрузить тарифы",
          );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialTariffs.length]);

  useEffect(() => {
    if (promoEnded) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setPromoEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [promoEnded]);

  const urgent = !promoEnded && remaining <= URGENT_THRESHOLD;

  const selected = useMemo(
    () => tariffs.find((t) => t.id === selectedId) ?? null,
    [tariffs, selectedId],
  );

  const onBuy = useCallback(() => {
    if (!accepted) {
      setShowCheckboxError(true);
      window.alert(
        "Отметьте согласие с офертой — без этого оформление недоступно.",
      );
      return;
    }
    setShowCheckboxError(false);
    if (!selected) {
      window.alert("Выберите тариф на карточках выше.");
      return;
    }
    const amount = promoEnded ? selected.full_price : selected.price;
    window.alert(
      `Переход к оплате: «${selected.period}» — ${amount.toLocaleString("ru-RU")} ₽`,
    );
  }, [accepted, selected, promoEnded]);

  return (
    <div className="min-h-screen text-white">
      <header
        className="sticky top-0 z-50 bg-[#1a4d2e] shadow-lg shadow-black/25"
        role="banner"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-2 px-4 py-4 text-center sm:flex-row sm:flex-wrap sm:gap-6">
          <p className="max-w-xl text-sm font-semibold leading-snug text-white sm:text-base">
            {promoEnded
              ? "Время акции истекло — отображаются стандартные цены."
              : "Успейте открыть пробную неделю"}
          </p>
          <div
            className={[
              "font-mono text-3xl font-bold tabular-nums tracking-tight transition-colors duration-300",
              promoEnded ? "text-white/40" : "",
              urgent && !promoEnded ? "timer-urgent text-red-500" : "",
              !urgent && !promoEnded ? "text-[var(--timer-normal)]" : "",
            ].join(" ")}
            aria-live="polite"
            aria-label={
              promoEnded
                ? "Таймер остановлен"
                : `Осталось времени ${formatMMSS(remaining)}`
            }
          >
            {promoEnded ? "00:00" : formatMMSS(remaining)}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 py-6 pb-16 sm:px-4 sm:py-10">
        {loadError && (
          <p
            className="mb-6 rounded-2xl border border-amber-500/50 bg-amber-950/40 px-4 py-3 text-center text-sm text-amber-100"
            role="alert"
          >
            {loadError}
          </p>
        )}

        <div className="rounded-[28px] bg-[#2d2d2d] p-5 shadow-2xl shadow-black/40 sm:p-8 md:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
            <div className="flex shrink-0 justify-center lg:sticky lg:top-[88px] lg:w-[min(100%,280px)] lg:self-start xl:w-[300px]">
              <div className="relative aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-3xl bg-[#363636] lg:max-w-none">
                <Image
                  src={HERO_IMAGE}
                  alt="Спортсмен с гантелями"
                  fill
                  className="object-cover object-[center_20%]"
                  sizes="(min-width: 1024px) 300px, 280px"
                  priority
                />
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-center text-2xl font-bold leading-tight sm:text-left sm:text-3xl md:text-4xl">
                Выбери подходящий для себя{" "}
                <span className="text-[#ff9900]">тариф</span>
              </h1>

              {featuredTariff && (
                <div className="mt-8">
                  <TariffCard
                    tariff={featuredTariff}
                    selected={featuredTariff.id === selectedId}
                    promoEnded={promoEnded}
                    featured
                    showHitBadge
                    onSelect={() => {
                      setSelectedId(featuredTariff.id);
                      setShowCheckboxError(false);
                    }}
                  />
                </div>
              )}

              {otherTariffs.length > 0 && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {otherTariffs.map((t) => (
                    <TariffCard
                      key={t.id}
                      tariff={t}
                      selected={t.id === selectedId}
                      promoEnded={promoEnded}
                      featured={false}
                      showHitBadge={false}
                      onSelect={() => {
                        setSelectedId(t.id);
                        setShowCheckboxError(false);
                      }}
                    />
                  ))}
                </div>
              )}

              <section
                className="mt-10 border-t border-white/10 pt-8"
                aria-labelledby="checkout-heading"
              >
                <h2
                  id="checkout-heading"
                  className="sr-only"
                >
                  Оформление заказа
                </h2>
                {selected && (
                  <p className="mb-4 text-sm text-[#a3a3a3]">
                    Выбрано:{" "}
                    <span className="font-semibold text-white">
                      {selected.period}
                    </span>
                  </p>
                )}

                <label
                  className={[
                    "flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors",
                    showCheckboxError && !accepted
                      ? "border-red-500 bg-red-950/35 ring-2 ring-red-500/50"
                      : "border-white/15 bg-[#363636]/50 hover:border-white/25",
                  ].join(" ")}
                >
                  <input
                    type="checkbox"
                    className="checkbox-tariff"
                    checked={accepted}
                    onChange={(e) => {
                      setAccepted(e.target.checked);
                      if (e.target.checked) setShowCheckboxError(false);
                    }}
                  />
                  <span className="text-sm leading-relaxed text-[#d4d4d4]">
                    Я согласен с офертой и подтверждаю ознакомление с условиями.
                  </span>
                </label>

                <button
                  type="button"
                  onClick={onBuy}
                  className="btn-buy-blink mt-6 w-full rounded-2xl bg-[#ff9900] px-4 py-4 text-center text-base font-bold tracking-wide text-black outline-none focus-visible:ring-2 focus-visible:ring-[#ff9900] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2d2d2d]"
                >
                  Купить
                </button>

                <div className="mt-8 flex justify-center">
                  <div className="rounded-full border-2 border-[#1a4d2e] bg-[#1a4d2e]/25 px-6 py-3 text-center text-sm font-semibold text-white">
                    гарантия возврата 30 дней
                  </div>
                </div>

                <p className="mx-auto mt-6 max-w-xl text-center text-[11px] leading-relaxed text-white/40 sm:text-xs">
                  Информация на странице не является публичной офертой. Оплата и
                  доступ к сервису оформляются в соответствии с пользовательским
                  соглашением. Оператор вправе изменить условия.
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function TariffCard({
  tariff,
  selected,
  promoEnded,
  featured,
  showHitBadge,
  onSelect,
}: {
  tariff: Tariff;
  selected: boolean;
  promoEnded: boolean;
  featured: boolean;
  showHitBadge: boolean;
  onSelect: () => void;
}) {
  const pct = discountPercent(tariff.price, tariff.full_price);
  const showDiscountBadge = pct > 0 && !promoEnded;
  const hasTopBadges = showDiscountBadge || (showHitBadge && featured);
  const topBadgePad = hasTopBadges
    ? featured
      ? "pt-12"
      : "pt-10"
    : "";

  return (
    <article
      className={[
        "relative rounded-[24px] border-2 bg-[#363636] text-left transition-[border-color,box-shadow] duration-300",
        selected
          ? "border-[#ff9900] shadow-[0_0_24px_-4px_rgba(255,153,0,0.45)]"
          : "border-white/10 hover:border-white/20",
        featured ? "p-6 sm:p-8" : "p-5",
      ].join(" ")}
    >
      {showDiscountBadge && (
        <span className="absolute left-4 top-4 z-10 rounded-lg bg-[#ff9900] px-2.5 py-1 text-xs font-extrabold text-black shadow-md">
          −{pct}%
        </span>
      )}
      {showHitBadge && featured && (
        <span className="absolute right-4 top-4 z-10 rounded-lg bg-[#ff9900] px-3 py-1 text-[11px] font-black uppercase tracking-wide text-black shadow-md">
          хит!
        </span>
      )}

      <button
        type="button"
        onClick={onSelect}
        className={["w-full text-left", topBadgePad].join(" ")}
        aria-pressed={selected}
      >
        <h3
          className={[
            "font-bold text-white",
            featured ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl",
          ].join(" ")}
        >
          {tariff.period}
        </h3>
        <p
          className={[
            "mt-2 text-[#a3a3a3]",
            featured ? "text-base" : "text-sm",
          ].join(" ")}
        >
          {tariff.text}
        </p>

        <div className="mt-6 space-y-1">
          {pct > 0 ? (
            <>
              <div
                className={[
                  "grid transition-[grid-template-rows,opacity] duration-500 ease-out",
                  promoEnded
                    ? "grid-rows-[0fr] opacity-0"
                    : "grid-rows-[1fr] opacity-100",
                ].join(" ")}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="flex flex-wrap items-baseline gap-2 pb-1">
                    <span
                      className={[
                        "font-extrabold text-white",
                        featured ? "text-4xl sm:text-5xl" : "text-2xl",
                      ].join(" ")}
                    >
                      {tariff.price} ₽
                    </span>
                    <span className="text-sm text-white/45 line-through">
                      {tariff.full_price} ₽
                    </span>
                  </div>
                </div>
              </div>
              <div
                className={[
                  "transition-all duration-500 ease-out",
                  promoEnded
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none max-h-0 -translate-y-1 overflow-hidden opacity-0",
                ].join(" ")}
              >
                <p
                  key={promoEnded ? "revealed" : "hidden"}
                  className={[
                    "price-reveal-pop font-extrabold text-white",
                    featured ? "text-4xl sm:text-5xl" : "text-2xl",
                  ].join(" ")}
                >
                  {tariff.full_price} ₽
                </p>
                <p className="mt-1 text-sm font-medium text-[#a3a3a3]">
                  Стандартная цена
                </p>
              </div>
            </>
          ) : (
            <>
              <p
                className={[
                  "font-extrabold text-white",
                  featured ? "text-4xl sm:text-5xl" : "text-2xl",
                ].join(" ")}
              >
                {tariff.full_price} ₽
              </p>
              <p className="mt-1 text-xs text-[#a3a3a3]">Без скидки</p>
            </>
          )}
        </div>
      </button>
    </article>
  );
}
