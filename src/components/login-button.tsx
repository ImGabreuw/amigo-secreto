'use client'

import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { FcGoogle } from 'react-icons/fc'

export function LoginButton() {
  return (
    <Button
      variant="outline"
      onClick={() => signIn('google', { callbackUrl: '/partidas' })}
      className="w-full"
    >
      <FcGoogle className="mr-2 h-4 w-4" />
      Continuar com Google
    </Button>
  )
}

