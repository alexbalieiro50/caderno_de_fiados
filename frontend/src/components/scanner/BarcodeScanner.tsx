"use client";

/**
 * BarcodeScanner
 * ---------------------------------------------------------------
 * Componente de leitura CONTÍNUA de código de barras via câmera,
 * usando @zxing/browser (wrapper do @zxing/library para Web APIs).
 *
 * Uso:
 *  <BarcodeScanner
 *    onDetected={(codigo) => console.log(codigo)}
 *    onError={(msg) => toast.error(msg)}
 *  />
 *
 * Instalação:
 *  npm install @zxing/browser @zxing/library
 * ---------------------------------------------------------------
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import {
  NotFoundException,
  DecodeHintType,
  BarcodeFormat,
} from "@zxing/library";
import { CameraOff, Zap, ZapOff } from "lucide-react";

// Restringe a busca aos formatos que produtos de mercado realmente usam.
// Sem isso, o ZXing tenta decodificar TODOS os formatos existentes (inclusive
// QR Code, PDF417, Aztec...) em todo frame — mais lento e mais chance de errar
// justamente o formato que importa aqui.
const FORMATOS_ACEITOS = [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.ITF,
];

const HINTS = new Map();
HINTS.set(DecodeHintType.POSSIBLE_FORMATS, FORMATOS_ACEITOS);
HINTS.set(DecodeHintType.TRY_HARDER, true); // mais tentativas por frame — ajuda em código borrado/de longe

interface BarcodeScannerProps {
  /** Chamado a cada leitura válida (o componente já faz debounce/anti-repetição) */
  onDetected: (codigoBarras: string) => void;
  /** Chamado se a câmera não puder ser acessada */
  onError?: (mensagem: string) => void;
  /** Pausa a leitura sem desmontar o componente (ex: enquanto um modal está aberto) */
  paused?: boolean;
}

/**
 * Traduz os nomes de erro padronizados da MediaDevices API (sempre em inglês,
 * vêm do navegador) para uma mensagem específica e acionável em português.
 * Sem isso, o comerciante só veria algo como "Permission denied" sem entender o que fazer.
 */
function mensagemErroCamera(err: unknown): string {
  const nome = err instanceof Error ? err.name : "";

  switch (nome) {
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Permissão da câmera negada. Nas configurações do navegador, permita o acesso à câmera para este site.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "Nenhuma câmera foi encontrada neste dispositivo.";
    case "NotReadableError":
    case "TrackStartError":
      return "A câmera já está sendo usada por outro aplicativo. Feche-o e tente de novo.";
    case "OverconstrainedError":
      return "Não foi possível configurar a câmera traseira. Tente outro dispositivo.";
    default:
      return err instanceof Error && err.message
        ? err.message
        : "Não foi possível acessar a câmera. Verifique as permissões do navegador.";
  }
}

export function BarcodeScanner({
  onDetected,
  onError,
  paused = false,
}: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const ultimoCodigoRef = useRef<{ codigo: string; timestamp: number } | null>(
    null,
  );

  const [torchDisponivel, setTorchDisponivel] = useState(false);
  const [torchAtiva, setTorchAtiva] = useState(false);
  const [statusCamera, setStatusCamera] = useState<
    "iniciando" | "ativa" | "erro"
  >("iniciando");

  // Evita disparar onDetected várias vezes seguidas para o MESMO código
  // (a leitura contínua pode reconhecer o mesmo produto 10x por segundo)
  const registrarLeitura = useCallback(
    (codigo: string) => {
      const agora = Date.now();
      const ultima = ultimoCodigoRef.current;

      const eRepeticaoRecente =
        ultima && ultima.codigo === codigo && agora - ultima.timestamp < 2500;
      if (eRepeticaoRecente) return;

      ultimoCodigoRef.current = { codigo, timestamp: agora };

      // Feedback tátil rápido (funciona na maioria dos Androids; iOS ignora silenciosamente)
      if (navigator.vibrate) navigator.vibrate(80);

      onDetected(codigo);
    },
    [onDetected],
  );

  useEffect(() => {
    if (paused) {
      controlsRef.current?.stop();
      return;
    }

    const reader = new BrowserMultiFormatReader(HINTS);
    let ativo = true;

    async function iniciarScanner() {
      try {
        const dispositivos =
          await BrowserMultiFormatReader.listVideoInputDevices();
        // Prioriza câmera traseira (facing environment) — padrão em celulares
        const camTraseira =
          dispositivos.find((d) =>
            /back|traseira|rear|environment/i.test(d.label),
          ) ?? dispositivos[0];

        if (!camTraseira)
          throw new Error("Nenhuma câmera encontrada no dispositivo.");

        // decodeFromConstraints (em vez de decodeFromVideoDevice) permite pedir foco
        // contínuo e resolução maior — sem isso, o navegador às vezes usa uma
        // configuração "genérica" que fica desfocada de perto, exatamente a
        // distância em que se lê um código de barras.
        const constraints: MediaStreamConstraints = {
          video: {
            deviceId: { exact: camTraseira.deviceId },
            facingMode: "environment",
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            // focusMode não é um constraint padrão do TS DOM lib ainda, mas é
            // suportado pela maioria dos navegadores Android/Chrome — daí o "as any"
            advanced: [
              { focusMode: "continuous" } as unknown as MediaTrackConstraintSet,
            ],
          },
        };

        const controls = await reader.decodeFromConstraints(
          constraints,
          videoRef.current!,
          (resultado, erro) => {
            if (resultado) {
              registrarLeitura(resultado.getText());
            }
            // NotFoundException é disparada a cada frame sem código — é esperado, não é erro real
            if (erro && !(erro instanceof NotFoundException)) {
              console.warn("Erro de leitura do scanner:", erro);
            }
          },
        );

        if (!ativo) {
          controls.stop();
          return;
        }

        controlsRef.current = controls;
        setStatusCamera("ativa");

        // Verifica suporte a flash/lanterna (nem todo navegador expõe isso)
        const track = (
          videoRef.current?.srcObject as MediaStream
        )?.getVideoTracks()?.[0];
        const capacidades =
          track?.getCapabilities?.() as MediaTrackCapabilities & {
            torch?: boolean;
          };
        setTorchDisponivel(Boolean(capacidades?.torch));
      } catch (err) {
        setStatusCamera("erro");
        const msg = mensagemErroCamera(err);
        onError?.(msg);
      }
    }

    iniciarScanner();

    return () => {
      ativo = false;
      controlsRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, registrarLeitura]);

  const alternarTorch = async () => {
    const track = (
      videoRef.current?.srcObject as MediaStream
    )?.getVideoTracks()?.[0];
    if (!track) return;
    try {
      await track.applyConstraints({
        advanced: [{ torch: !torchAtiva } as any],
      });
      setTorchAtiva((v) => !v);
    } catch {
      // dispositivo não suporta troca dinâmica — ignora silenciosamente
    }
  };

  return (
    <div className="relative w-full aspect-[4/3] bg-black rounded-2xl overflow-hidden">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        muted
        playsInline
      />

      {/* Moldura guia de enquadramento */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[80%] h-[35%] border-2 border-white/80 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
      </div>

      {statusCamera === "erro" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-neutral-900 text-white p-6 text-center">
          <CameraOff className="w-8 h-8" />
          <p className="text-sm">Não foi possível acessar a câmera.</p>
        </div>
      )}

      {torchDisponivel && statusCamera === "ativa" && (
        <button
          onClick={alternarTorch}
          className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-black/60 flex items-center justify-center text-white active:scale-95 transition"
          aria-label="Ligar/desligar lanterna"
        >
          {torchAtiva ? (
            <ZapOff className="w-5 h-5" />
          ) : (
            <Zap className="w-5 h-5" />
          )}
        </button>
      )}
    </div>
  );
}
