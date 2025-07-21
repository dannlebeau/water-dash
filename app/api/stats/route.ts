import { NextResponse } from "next/server";
import { getRealStatsFromDB } from '../../../scripts/get-real-stats.js';

export async function GET() {
  try {
    const stats = await getRealStatsFromDB(); //llama a los datos

    return NextResponse.json({
      success: true,
      data: stats,
      message: "Estadísticas obtenidas de la base de datos",
    });
  } catch (error: unknown) { // 1. Explicitly type 'error' as unknown
    console.error("Error en la API al obtener estadísticas:", error); // 2. Log the full error object

    // 3. Use a type guard to safely get the error message
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";

    return NextResponse.json(
      {
        success: false,
        error: errorMessage, // 4. Use the safely obtained message
      },
      { status: 500 },
    );
  }
}

/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/