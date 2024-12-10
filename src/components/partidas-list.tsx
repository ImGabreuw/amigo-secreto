'use client'

import { usePartidas } from '@/hooks/use-partidas'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'

export function PartidasList() {
  const { partidas } = usePartidas()

  if (partidas.length === 0) {
    return <p className="text-center mt-10">Você ainda não tem partidas. Crie uma nova!</p>
  }

  return (
    <div className="grid gap-6 mt-6 md:grid-cols-2 lg:grid-cols-3">
      {partidas.map((partida) => (
        <Card key={partida.id}>
          <CardHeader>
            <CardTitle>{partida.nome}</CardTitle>
            <CardDescription>{new Date(partida.data).toLocaleDateString()}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href={`/partidas/${partida.id}`} className="text-blue-500 hover:underline">
              Ver detalhes
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

