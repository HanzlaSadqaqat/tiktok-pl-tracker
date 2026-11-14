import type { Metadata } from "next";
import { ClientsManager } from "@/components/ClientsManager";
import { listClients, memberCounts } from "@/lib/clients";
import { requirePage } from "@/lib/session";

export const metadata: Metadata = { title: "Clients" };
export const dynamic = "force-dynamic";

export default async function ManageClientsPage() {
  await requirePage("admin");
  const [clients, people] = await Promise.all([listClients(), memberCounts()]);
  return <ClientsManager initial={clients} people={people} />;
}
