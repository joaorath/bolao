import Link from "next/link";

import { login } from "@/app/auth/actions";
import { BrandLogo } from "@/components/brand-logo";
import { PersistentAuthForm } from "@/components/persistent-auth-form";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
    next?: string;
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center">
      <section className="w-full rounded-3xl border border-slate-800 bg-[#08263d] p-7 shadow-2xl">
        <div className="text-center">
          <BrandLogo />

          <h1 className="mt-5 text-3xl font-extrabold">
            Entrar
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Acesse seus bolões e palpites.
          </p>
        </div>

        {params.error && (
          <div className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-300">
            {params.error}
          </div>
        )}

        {params.message && (
          <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-300">
            {params.message}
          </div>
        )}

        <PersistentAuthForm
          action={login}
          sensitiveFields={["password"]}
          className="mt-7 space-y-5"
        >
          {params.next && (
            <input
              type="hidden"
              name="next"
              value={params.next}
            />
          )}

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-300">
              E-mail
            </span>

            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="voce@email.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-300">
              Senha
            </span>

            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={8}
              placeholder="Sua senha"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-brand-primary"
            />
          </label>

          <div className="flex justify-end">
            <Link
              href="/recuperar-senha"
              className="text-sm font-bold text-brand-primary transition hover:text-brand-primary-hover"
            >
              Esqueci minha senha
            </Link>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-slate-950 transition hover:bg-brand-primary-hover"
          >
            Entrar
          </button>
        </PersistentAuthForm>

        <p className="mt-6 text-center text-sm text-slate-400">
          Ainda não tem uma conta?{" "}
          <Link
            href="/cadastro"
            className="font-bold text-brand-primary"
          >
            Criar conta
          </Link>
        </p>
      </section>
    </div>
  );
}