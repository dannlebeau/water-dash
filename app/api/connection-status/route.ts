// app/api/connection-status/route.ts (Ejemplo para App Router)

import { NextResponse } from "next/server";
import { Pool } from "pg"; // Importa Pool aquí, no en el componente


const DB_HOST = process.env.DB_HOST || "database-new-points-1.citcmwwmawde.us-east-1.rds.amazonaws.com";
const DB_PORT = Number(process.env.DB_PORT) || 5432;
const DB_USER = process.env.DB_USER || "postgres";
const DB_DATABASE = process.env.DB_DATABASE;
const DB_PASSWORD = process.env.DB_PASSWORD; 

export async function GET() {
  let connectionStatus = "connecting";
  let tableExists = false;
  let recordCount = 0;
  let errorMessage: string | null = null;

  // Crea el pool dentro del handler o como una instancia singleton si ya no lo tienes en lib/database.ts
  const pool = new Pool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    database: DB_DATABASE,
    password: DB_PASSWORD,
    ssl: { rejectUnauthorized: false }, // Revisa esta configuración para producción
  });

  try {
    // Probar conexión básica
    await pool.query("SELECT NOW()");
    connectionStatus = "connected";

    // Verificar si la tabla existe
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'puntos_mapa'
      )
    `);
    tableExists = tableCheck.rows[0].exists;

    if (tableExists) {
      // Contar registros
      const countResult = await pool.query("SELECT COUNT(*) as count FROM puntos_mapa");
      recordCount = Number.parseInt(countResult.rows[0].count);
    }

  } catch (error: unknown) { // Tipado correcto del error
    errorMessage = error instanceof Error ? error.message : "An unknown error occurred during connection test.";
    console.error("Connection test failed:", errorMessage, error);
    connectionStatus = "error";
  } finally {
    // Es CRUCIAL cerrar el pool después de cada operación en una API Route
    // o manejar el ciclo de vida del pool cuidadosamente para evitar fugas de conexiones.
    // Si estás usando un pool global de `lib/database.ts`, asegúrate de no cerrarlo prematuramente.
    // Para esta prueba específica, podemos cerrarlo.
    await pool.end();
  }

  return NextResponse.json({
    connectionStatus,
    tableExists,
    recordCount,
    errorMessage,
  });
}


/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/