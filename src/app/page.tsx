import { type Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { LoginButton } from '@/components/login-button'

export const metadata: Metadata = {
  title: 'Login | Amigo Secreto',
  description: 'Faça login para acessar o Amigo Secreto',
}

export default function LoginPage() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <Image
            src="/logo.png"
            alt="Amigo Secreto"
            width={250}
            height={250}
            className="mx-auto mb-6"
          />
          <h1 className="text-2xl font-semibold tracking-tight">
            Bem-vindo ao Amigo Secreto
          </h1>
          <p className="text-sm text-muted-foreground">
            Faça login para gerenciar suas partidas de amigo secreto
          </p>
        </div>
        <LoginButton />
        <p className="px-8 text-center text-sm text-muted-foreground">
          Ao clicar em continuar, você concorda com nossos{" "}
          <Link
            href="/terms"
            className="underline underline-offset-4 hover:text-primary"
          >
            Termos de Serviço
          </Link>{" "}
          e{" "}
          <Link
            href="/privacy"
            className="underline underline-offset-4 hover:text-primary"
          >
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </div>
  )
}

