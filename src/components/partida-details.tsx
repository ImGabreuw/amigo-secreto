import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PartidaProps {
  id: string;
}

export function PartidaDetails({ id }: PartidaProps) {
  if (!partida) {
    return <div>Carregando...</div>;
  }

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">{partida.nome}</h1>
      <p className="mb-4">
        Data: {new Date(partida.data).toLocaleDateString()}
      </p>
      <h2 className="mb-4 text-2xl font-semibold">Participantes</h2>
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {partida.participantes.map((participante, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle>{participante.nome}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Email: {participante.email}</p>
              {partida.sorteado && (
                <p className="mt-2">
                  Dará presente para: Participante {index + 1}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
