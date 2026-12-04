"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";

/** Botón «Cerrar sesión» de ancho completo según maqueta Figma. */
export default function BotonCerrarSesionFull() {
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);

  return (
    <button
      type="button"
      className="figma-btn figma-btn-outline figma-btn-full"
      disabled={saliendo}
      onClick={async () => {
        setSaliendo(true);
        try {
          await getSupabaseBrowserClient().auth.signOut();
        } finally {
          router.replace("/login");
          router.refresh();
        }
      }}
    >
      {saliendo ? "Saliendo…" : "Cerrar sesión"}
    </button>
  );
}
