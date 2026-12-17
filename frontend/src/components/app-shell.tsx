"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { ReactNode } from "react";

import {
  MobileNavigation,
  Sidebar,
} from "@/components/navigation";

import type { NavigationUser } from "@/components/navigation";

type AppShellProps = {
  children: ReactNode;
  user: NavigationUser | null;
};

function AppBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#03182b]"
    >
      <picture className="absolute inset-0 block h-full w-full">
        <source
          media="(min-width: 768px)"
          srcSet="/brand/bg-parazao-desktop.png"
        />

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/bg-parazao.webp"
          alt=""
          className="h-full w-full object-cover object-top md:object-center"
        />
      </picture>

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,14,27,0.18)_0%,rgba(2,14,27,0.34)_48%,rgba(2,14,27,0.62)_100%)]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(21,159,232,0.07)_0%,transparent_52%)]" />
    </div>
  );
}
export function AppShell({
  children,
  user,
}: AppShellProps) {
  const pathname = usePathname();

  const isAuthenticationPage =
    pathname === "/login" ||
    pathname === "/cadastro" ||
    pathname === "/recuperar-senha" ||
    pathname === "/redefinir-senha" ||
    pathname.startsWith("/auth/");

  const isPublicLandingPage =
    pathname === "/" && !user;

  if (
    isAuthenticationPage ||
    isPublicLandingPage
  ) {
    return (
      <div className="relative min-h-screen overflow-x-hidden text-white">
        <AppBackground />

        <main className="relative z-10 min-h-screen">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden text-white">
      <AppBackground />

      <Sidebar user={user} />

      <div className="relative z-10 lg:pl-64">
        <header className="liquid-glass-nav sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 px-4 sm:px-5 lg:hidden">
          <Link
            href="/palpites"
            aria-label="Ir para os palpites"
            className="flex min-w-0 items-center gap-3"
          >
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-brand-primary/30 bg-[#030609] shadow-lg shadow-black/30">
              <Image
                src="/brand/charqueons-league-square.png"
                alt="Logo da Charqueons League"
                fill
                priority
                sizes="40px"
                className="object-cover"
                loading="eager"
              />
            </span>

            <strong className="truncate font-extrabold">
              Charqueons
            </strong>
          </Link>

          <Link
            href="/perfil"
            aria-label="Abrir meu perfil"
            title="Abrir meu perfil"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-secondary text-xs font-bold transition hover:bg-brand-secondary-hover focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            {user?.initials ?? "CL"}
          </Link>
        </header>

        <main className="relative px-4 py-8 pb-28 sm:px-5 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}