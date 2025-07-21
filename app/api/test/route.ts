// app/api/test/route.ts (or any other file with this error)

import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Your API logic here
    // Example:
    return NextResponse.json({
      success: true,
      message: "API funcionando",
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) { // <-- 1. Change 'error' to 'error: unknown'
    // This line is good for debugging, shows the full error object
    console.error("Error en la API:", error);

    // <-- 2. Safely get the error message using a type guard
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";

    return NextResponse.json(
      {
        success: false,
        error: errorMessage, // <-- 3. Use the safely obtained message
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