
"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Carga dinámica para evitar SSR del mapa
const MapView = dynamic(() => import("./map-view").then(mod =>mod.MapView), { ssr: false });

export default function ClientMapWrapper() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-[500px]">Cargando mapa...</div>;

  return <MapView />;
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/