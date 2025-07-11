// Ruta: tu-proyecto/app/api/data/route.ts

import { NextResponse } from "next/server";
// Importa SOLO la función 'getTableData' y su interfaz 'TableRowData' de tu lib/database.ts.
// Ajusta la ruta de importación según la ubicación real de tu lib/database.ts
// Por ejemplo, si app/api/data/route.ts está en `app/api/data/route.ts`
// y lib/database.ts está en `lib/database.ts`, la ruta podría ser `../../../lib/database`.
import { getTableData, TableRowData } from '../../../lib/database'; // <--- ¡Ajusta esta ruta!


// Este Route Handler manejará las solicitudes GET a /api/data
export async function GET() {
  try {
    const data: TableRowData[] = await getTableData(); // Llama a la función de tu librería de base de datos

    // Devuelve los datos obtenidos en un formato JSON esperado por tu frontend
    return NextResponse.json({
      success: true,
      data: data,
      message: "Datos de la tabla obtenidos exitosamente.",
    });
  } catch (error: unknown) {
    // Manejo de errores robusto para la API
    const errorMessage = error instanceof Error ? error.message : "Un error desconocido ocurrió al obtener los datos de la tabla.";
    console.error("Error en la API /api/data:", errorMessage, error);

    // Devuelve una respuesta de error con estado 500
    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}

// NO EXPORTES NADA MÁS EN ESTE ARCHIVO QUE NO SEAN LOS MÉTODOS HTTP (GET, POST, etc.)
// o configuraciones específicas de Next.js para Route Handlers.