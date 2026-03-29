import { TariffsClient } from "@/components/tariffs/TariffsClient";
import type { Tariff } from "@/types/tariff";

const UPSTREAM = "https://t-core.fit-hub.pro/Test/GetTariffs";

async function fetchTariffsServer(): Promise<Tariff[]> {
  try {
    const res = await fetch(UPSTREAM, {
      next: { revalidate: 300 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const initialTariffs = await fetchTariffsServer();

  return <TariffsClient initialTariffs={initialTariffs} />;
}
