'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { NewPartidaForm } from '@/components/new-partida-form'

export function NewPartidaButton() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Nova Partida</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Criar Nova Partida</DialogTitle>
        </DialogHeader>
        <NewPartidaForm onSuccess={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

