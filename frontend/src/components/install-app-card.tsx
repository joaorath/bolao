"use client";

import {
  useEffect,
  useState,
} from "react";

type DeviceType =
  | "loading"
  | "ios"
  | "android"
  | "desktop";

type InstallChoice = {
  outcome:
    | "accepted"
    | "dismissed";
};

type BeforeInstallPromptEvent =
  Event & {
    prompt: () => Promise<void>;

    userChoice:
      Promise<InstallChoice>;
  };

type NavigatorWithStandalone =
  Navigator & {
    standalone?: boolean;
  };

export function InstallAppCard() {
  const [
    deviceType,
    setDeviceType,
  ] =
    useState<DeviceType>(
      "loading",
    );

  const [
    installed,
    setInstalled,
  ] = useState(false);

  const [
    deferredPrompt,
    setDeferredPrompt,
  ] =
    useState<BeforeInstallPromptEvent | null>(
      null,
    );

  const [
    installing,
    setInstalling,
  ] = useState(false);

  const [
    message,
    setMessage,
  ] = useState("");

  useEffect(() => {
    const navigatorWithStandalone =
      navigator as
        NavigatorWithStandalone;

    const isStandalone =
      window.matchMedia(
        "(display-mode: standalone)",
      ).matches ||
      navigatorWithStandalone
        .standalone === true;

    setInstalled(isStandalone);

    const userAgent =
      navigator.userAgent
        .toLowerCase();

    const isIos =
      /iphone|ipad|ipod/.test(
        userAgent,
      );

    const isAndroid =
      /android/.test(
        userAgent,
      );

    if (isIos) {
      setDeviceType("ios");
    } else if (isAndroid) {
      setDeviceType(
        "android",
      );
    } else {
      setDeviceType(
        "desktop",
      );
    }

    function handleInstallPrompt(
      event: Event,
    ) {
      event.preventDefault();

      setDeferredPrompt(
        event as
          BeforeInstallPromptEvent,
      );
    }

    function handleInstalled() {
      setInstalled(true);
      setDeferredPrompt(null);

      setMessage(
        "Charqueons League foi instalado com sucesso.",
      );
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleInstallPrompt,
    );

    window.addEventListener(
      "appinstalled",
      handleInstalled,
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleInstallPrompt,
      );

      window.removeEventListener(
        "appinstalled",
        handleInstalled,
      );
    };
  }, []);

  async function installApp() {
    if (!deferredPrompt) {
      return;
    }

    setInstalling(true);
    setMessage("");

    try {
      await deferredPrompt
        .prompt();

      const choice =
        await deferredPrompt
          .userChoice;

      if (
        choice.outcome ===
        "accepted"
      ) {
        setMessage(
          "Instalação aceita. O Charqueons aparecerá na sua tela inicial.",
        );
      } else {
        setMessage(
          "Instalação cancelada. Você pode tentar novamente quando quiser.",
        );
      }

      setDeferredPrompt(null);
    } catch (error) {
      console.error(
        "Erro ao instalar aplicativo:",
        error,
      );

      setMessage(
        "Não foi possível abrir a instalação automática. Use as instruções abaixo.",
      );
    } finally {
      setInstalling(false);
    }
  }

  if (
    deviceType === "loading"
  ) {
    return (
      <section className="mt-6 rounded-2xl border border-slate-800 bg-[#08263d] p-6 text-sm text-slate-400">
        Verificando opções de
        instalação...
      </section>
    );
  }

  if (installed) {
    return (
      <section className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="text-3xl"
          >
            ✅
          </span>

          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-300">
              APLICATIVO INSTALADO
            </span>

            <h2 className="mt-2 text-xl font-extrabold">
              Charqueons está na
              sua tela inicial
            </h2>

            <p className="mt-2 text-sm leading-6 text-emerald-100/80">
              Você já está usando
              o Charqueons League
              como aplicativo.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#08263d]">
      <div className="grid lg:grid-cols-[0.75fr_1.25fr]">
        <div className="flex items-center border-b border-slate-800 bg-slate-950/30 p-6 lg:border-b-0 lg:border-r">
          <div>
            <span className="text-5xl">
              📱
            </span>

            <span className="mt-5 block text-xs font-extrabold uppercase tracking-[0.2em] text-brand-primary">
              CHARQUEONS NO CELULAR
            </span>

            <h2 className="mt-2 text-2xl font-extrabold">
              Instalar aplicativo
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              Acesse mais rápido,
              use em tela cheia e
              tenha o Charqueons na
              tela inicial do seu
              celular.
            </p>

            {deferredPrompt && (
              <button
                type="button"
                disabled={
                  installing
                }
                onClick={() => {
                  void installApp();
                }}
                className="mt-5 w-full rounded-xl bg-brand-primary px-5 py-3 font-extrabold text-slate-950 transition hover:bg-brand-primary-hover disabled:cursor-wait disabled:opacity-60"
              >
                {installing
                  ? "Abrindo instalação..."
                  : "Instalar agora"}
              </button>
            )}

            {message && (
              <p className="mt-4 text-sm leading-6 text-slate-300">
                {message}
              </p>
            )}
          </div>
        </div>

        <div className="p-6">
          {deviceType ===
            "ios" && (
            <IosInstructions />
          )}

          {deviceType ===
            "android" && (
            <AndroidInstructions
              automaticAvailable={
                Boolean(
                  deferredPrompt,
                )
              }
            />
          )}

          {deviceType ===
            "desktop" && (
            <DesktopInstructions
              automaticAvailable={
                Boolean(
                  deferredPrompt,
                )
              }
            />
          )}
        </div>
      </div>
    </section>
  );
}

function IosInstructions() {
  return (
    <div>
      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
        IPHONE OU IPAD
      </span>

      <h3 className="mt-2 text-lg font-extrabold">
        Instalar pelo Safari
      </h3>

      <p className="mt-2 text-sm text-slate-400">
        O iPhone exige que a
        instalação seja feita
        manualmente pelo Safari.
      </p>

      <div className="mt-5 space-y-3">
        <InstructionStep
          number="1"
          text="Abra o Charqueons League no navegador Safari."
        />

        <InstructionStep
          number="2"
          text="Toque no botão Compartilhar, representado por um quadrado com uma seta para cima."
        />

        <InstructionStep
          number="3"
          text="Role as opções e toque em Adicionar à Tela de Início."
        />

        <InstructionStep
          number="4"
          text="Confirme tocando em Adicionar."
        />
      </div>
    </div>
  );
}

function AndroidInstructions({
  automaticAvailable,
}: {
  automaticAvailable: boolean;
}) {
  return (
    <div>
      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
        CELULAR ANDROID
      </span>

      <h3 className="mt-2 text-lg font-extrabold">
        Instalar pelo Chrome
      </h3>

      {automaticAvailable ? (
        <p className="mt-2 text-sm text-slate-400">
          Use o botão “Instalar
          agora” para adicionar o
          aplicativo automaticamente.
        </p>
      ) : (
        <>
          <p className="mt-2 text-sm text-slate-400">
            Caso o botão automático
            não apareça, siga estes
            passos:
          </p>

          <div className="mt-5 space-y-3">
            <InstructionStep
              number="1"
              text="Abra o Charqueons League no Google Chrome."
            />

            <InstructionStep
              number="2"
              text="Toque nos três pontos no canto superior do navegador."
            />

            <InstructionStep
              number="3"
              text="Escolha Instalar app ou Adicionar à tela inicial."
            />

            <InstructionStep
              number="4"
              text="Confirme a instalação."
            />
          </div>
        </>
      )}
    </div>
  );
}

function DesktopInstructions({
  automaticAvailable,
}: {
  automaticAvailable: boolean;
}) {
  return (
    <div>
      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
        COMPUTADOR
      </span>

      <h3 className="mt-2 text-lg font-extrabold">
        Acesse pelo celular
      </h3>

      {automaticAvailable ? (
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Este navegador também
          permite instalar o
          Charqueons no computador.
          Use o botão “Instalar
          agora”.
        </p>
      ) : (
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Abra o site publicado no
          Safari do iPhone ou no
          Chrome do Android e siga o
          passo a passo exibido no
          próprio perfil.
        </p>
      )}

      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/30 p-4">
        <strong className="block text-sm">
          Site oficial
        </strong>

        <span className="mt-1 block break-all text-sm text-brand-primary">
          charqueons-league.netlify.app
        </span>
      </div>
    </div>
  );
}

function InstructionStep({
  number,
  text,
}: {
  number: string;
  text: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/30 p-4">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary font-extrabold text-slate-950">
        {number}
      </span>

      <p className="pt-1 text-sm leading-6 text-slate-300">
        {text}
      </p>
    </div>
  );
}