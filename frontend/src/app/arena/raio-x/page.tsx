import type { Metadata } from "next";

import { ParazaoRaioX } from "@/components/parazao-raio-x";

export const metadata: Metadata = {
  title: "Raio-X do Parazão",
  description:
    "História, estádios, conquistas e curiosidades dos clubes do Campeonato Paraense.",
};

type RaioXPageProps = {
  searchParams: Promise<{
    clube?: string | string[];
  }>;
};

export default async function RaioXParazaoPage({
  searchParams,
}: RaioXPageProps) {
  const params = await searchParams;
  const requestedClub = Array.isArray(params.clube)
    ? params.clube[0]
    : params.clube;

  return (
    <div className="mx-auto max-w-7xl">
      <ParazaoRaioX initialClubSlug={requestedClub} />
    </div>
  );
}
