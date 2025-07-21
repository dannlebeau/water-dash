// File: app/api/map-data/route.ts
import { NextResponse } from "next/server"
import { getMapPoints } from "@/lib/database"

export async function GET() {
  try {
    const data = await getMapPoints(100); // Puedes ajustar el límite si lo deseas
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    console.error("❌ Error al obtener puntos del mapa:", error);
    return NextResponse.json({
      success: false,
      error: "No se pudo obtener la información de los puntos del mapa.",
    }, { status: 500 });
  }
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/