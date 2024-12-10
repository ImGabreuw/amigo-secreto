import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { PartidasList } from "@/components/partidas-list";
import { NewPartidaButton } from "@/components/new-partida-button";
import { auth } from "@/server/auth";

export const metadata: Metadata = {
  title: "Partidas | Amigo Secreto",
  description: "Gerencie suas partidas de amigo secreto",
};

export default async function PartidasPage() {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="mb-6 text-3xl font-bold">Suas Partidas</h1>
      <NewPartidaButton />
      <PartidasList />
    </div>
  );
}
