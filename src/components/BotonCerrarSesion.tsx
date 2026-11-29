"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase";

export default function BotonCerrarSesion() {
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);

  return (
    <button
      type="button"
      className="link-button"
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
