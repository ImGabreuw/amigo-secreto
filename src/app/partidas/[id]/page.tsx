import { type Metadata } from "next";
import { redirect } from "next/navigation";
import { PartidaDetails } from "@/components/partida-details";
import { auth } from "@/server/auth";

export const metadata: Metadata = {
  title: "Detalhes da Partida | Amigo Secreto",
  description: "Veja os detalhes da sua partida de amigo secreto",
};

export default async function PartidaPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  return (
    <div className="container mx-auto py-10">
      <PartidaDetails id={params.id} />
    </div>
  );
}
