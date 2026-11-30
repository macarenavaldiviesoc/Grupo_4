"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { destinoSeguro } from "@/lib/redireccion";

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
      setError("Ingresa tu correo y tu clave para continuar.");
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
      router.replace(destinoSeguro(params.get("next"), window.location.origin));
      router.refresh();
    } catch (err) {
      // Distingue un problema de configuración del sistema de uno de red.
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
    <form className="app-body" onSubmit={handleSubmit} noValidate aria-label="Inicio de sesión">
      <div>
        <h1 className="screen-title">Inicio de sesión</h1>
        <p className="screen-subtitle">Cuenta de Coordinador de Despacho o de Jefe/a de Operaciones</p>
      </div>

      <div className="field-group">
        <label htmlFor="correo" className="field-label">
          Correo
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
          value={clave}
          disabled={enviando}
          onChange={(e) => {
            setClave(e.target.value);
            setError(null);
          }}
        />
      </div>

      {error && (
        <div className="alert-box" role="alert">
          {error}
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-full" disabled={enviando}>
        {enviando ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <main className="page-shell">
      <div className="app-card">
        <header className="app-header">
          <div className="app-header-title">Despachos / Imprevistos</div>
          <div className="app-header-logo">Logo</div>
        </header>
        <Suspense fallback={<p className="app-body loading-text">Cargando…</p>}>
          <FormularioLogin />
        </Suspense>
      </div>
    </main>
  );
}
