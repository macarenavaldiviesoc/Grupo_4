"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { destinoSeguro } from "@/lib/redireccion";
import { puedeEntrarARuta, type Perfil } from "@/lib/permisos";

function FormularioLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (enviando) return;

    if (!correo.trim() || !clave) {
      setError("Ingresa tu usuario o correo y tu clave para continuar.");
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: correo.trim(),
        password: clave,
      });
      if (authError) {
        setError(
          authError.status === 400
            ? "El correo o la clave no son correctos. Revisa los datos e intenta de nuevo."
            : "No se pudo iniciar sesión por un problema del sistema. Intenta de nuevo en unos minutos."
        );
        return;
      }

      // Obtiene el rol verificado en el servidor para redirigir al flujo del cargo.
      const resPerfil = await fetch("/api/perfil", { cache: "no-store" });
      if (resPerfil.ok) {
        const data = (await resPerfil.json()) as {
          perfil: Perfil;
          inicio: string;
        };
        const rawNext = params.get("next");
        const safeNext = rawNext
          ? destinoSeguro(rawNext, window.location.origin)
          : null;
        const destino =
          safeNext && puedeEntrarARuta(data.perfil, safeNext)
            ? safeNext
            : data.inicio;
        router.replace(destino);
        router.refresh();
        return;
      }

      // Si no tiene rol activo, "/" muestra el estado denegado por defecto.
      router.replace("/");
      router.refresh();
    } catch (err) {
      const esConfiguracion =
        err instanceof Error && err.message.includes("Faltan variables de entorno");
      setError(
        esConfiguracion
          ? "No se pudo iniciar sesión por un problema de configuración del sistema, no de tus datos. Avisa al equipo responsable."
          : "No hay conexión con el servidor. Revisa tu conexión a internet e intenta de nuevo."
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form
      className="role-body"
      style={{ justifyContent: "center" }}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Inicio de sesión"
    >
      <div>
        <h1 className="figma-title">Inicio de sesión</h1>
        <p className="figma-subtitle">Ingresa con tu cuenta del sistema</p>
      </div>

      <div className="field-group">
        <label htmlFor="correo" className="field-label">
          Usuario
        </label>
        <input
          id="correo"
          type="email"
          autoComplete="username"
          className="text-input"
          placeholder="Nombre de usuario o correo"
          value={correo}
          disabled={enviando}
          onChange={(e) => {
            setCorreo(e.target.value);
            setError(null);
          }}
        />
      </div>

      <div className="field-group">
        <label htmlFor="clave" className="field-label">
          Clave
        </label>
        <input
          id="clave"
          type="password"
          autoComplete="current-password"
          className="text-input"
          placeholder="++++++++"
          value={clave}
          disabled={enviando}
          onChange={(e) => {
            setClave(e.target.value);
            setError(null);
          }}
        />
      </div>

      {error && (
        <div className="figma-alert" role="alert">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="figma-btn figma-btn-dark figma-btn-full"
        disabled={enviando}
      >
        {enviando ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="page-shell">
      <div className="role-card">
        <header className="app-header">
          <div className="app-header-title">Despachos / Imprevistos</div>
          <div className="app-header-logo">Logo</div>
        </header>
        <Suspense fallback={<p className="role-body loading-text">Cargando…</p>}>
          <FormularioLogin />
        </Suspense>
      </div>
    </main>
  );
}
