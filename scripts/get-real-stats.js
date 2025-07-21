// File: scripts/get-real-stats.js

// Paso 1: Importa el pool de conexiones centralizado desde lib/database.ts.
// Esto es CRÍTICO: NO crees un nuevo Pool aquí.
// Asegúrate de que la ruta '../lib/database.ts' sea correcta.
// ¡CORRECCIÓN CLAVE! Asegúrate de que el pool esté EXPORTADO en lib/database.ts.
import { pool } from '../lib/database.ts'; // Añadido '.ts' y asegurado que 'pool' se exporta desde database.ts
import { QueryResult } from "pg"; // Necesario para tipar QueryResult

/**
 * Obtiene estadísticas generales, por comunidad y por tipo de edificación de la base de datos.
 * Esta función es llamada por tu API Route /api/stats/route.ts.
 *
 * @returns {Promise<object>} Un objeto que contiene estadísticas generales formateadas para el frontend.
 */
export async function getRealStatsFromDB() {
  try {
    console.log("📊 Obteniendo estadísticas reales de puntos_mapa desde getRealStatsFromDB...");

    // Paso 2: Corrección en la consulta SQL para la columna "tiene agua".
    const statsQuery = `
      SELECT
        COUNT(*) as total_records,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as with_water,
        COUNT(CASE WHEN tiene_agua = 'No' THEN 1 END) as without_water,
        COUNT(DISTINCT CASE WHEN comunidad_indigena != 'No' THEN comunidad_indigena END) as indigenous_communities,
        COUNT(DISTINCT tipo_edificacion) as building_types
      FROM puntos_mapa
    `;

    const statsResult = await pool.query(statsQuery);
    const stats = statsResult.rows[0];

    // Mapea y convierte a número las estadísticas generales
    // Usa Number() con || 0 para garantizar que sean números y no NaN/null/undefined.
    const processedStats = {
      totalRecords: Number(stats.total_records || 0),
      withWater: Number(stats.with_water || 0),
      withoutWater: Number(stats.without_water || 0),
      indigenousCommunities: Number(stats.indigenous_communities || 0),
      buildingTypes: Number(stats.building_types || 0),
    };

    // Logs para tu consola de desarrollo (servidor), mostrando los valores procesados
    console.log("📈 ESTADÍSTICAS GENERALES (desde getRealStatsFromDB, procesadas):");
    console.log(`   Total de registros: ${processedStats.totalRecords}`);
    console.log(`   Con agua: ${processedStats.withWater}`);
    console.log(`   Sin agua: ${processedStats.withoutWater}`);
    console.log(`   Comunidades indígenas: ${processedStats.indigenousCommunities}`);
    console.log(`   Tipos de edificación: ${processedStats.buildingTypes}`);

    // --- (Opcional: Si quieres enviar datos de comunidad y edificación a tu frontend) ---
    // Si tu frontend necesita estos datos, debes descomentar estas consultas,
    // y luego incluirlas en el objeto de retorno.
    // Consulta de Estadísticas por Comunidad
    const communityQuery = `
      SELECT
        comunidad_indigena,
        nombre_comunidad_indigena,
        COUNT(*) as total_points,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as with_water
      FROM puntos_mapa
      WHERE comunidad_indigena IS NOT NULL OR nombre_comunidad_indigena IS NOT NULL
      GROUP BY comunidad_indigena, nombre_comunidad_indigena
      ORDER BY total_points DESC
      LIMIT 10
    `;
    const communityResult = await pool.query(communityQuery);
    console.log("\n🏘️ ESTADÍSTICAS POR COMUNIDAD:");
    communityResult.rows.forEach((row) => {
      console.log(
        `   ${row.nombre_comunidad_indigena || row.comunidad_indigena || "Desconocida"}: ${row.total_points} puntos (${row.with_water} con agua)`,
      );
    });

    // Consulta de Estadísticas por Tipo de Edificación
    const buildingQuery = `
      SELECT
        tipo_edificacion,
        COUNT(*) as total,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as with_water
      FROM puntos_mapa
      WHERE tipo_edificacion IS NOT NULL AND tipo_edificacion != ''
      GROUP BY tipo_edificacion
      ORDER BY total DESC
      LIMIT 10
    `;
    const buildingResult = await pool.query(buildingQuery);
    console.log("\n🏗️ ESTADÍSTICAS POR TIPO DE EDIFICACIÓN:");
    buildingResult.rows.forEach((row) => {
      console.log(`   ${row.tipo_edificacion}: ${row.total} puntos (${row.with_water} con agua)`);
    });

    // Consulta de Datos de Ejemplo (si tu frontend los necesita)
    const sampleQuery = `
      SELECT
        id, propietario, tipo_edificacion, nombre_comunidad_indigena,
        tiene_agua as tiene_agua_col, -- Alias para evitar conflicto con nombre de columna
        suministro_agua, fecha_creacion
      FROM puntos_mapa
      ORDER BY id
      LIMIT 5
    `;
    const sampleResult = await pool.query(sampleQuery);
    console.log("\n📋 DATOS DE EJEMPLO:");
    sampleResult.rows.forEach((row, index) => {
      console.log(`   ${index + 1}. ID: ${row.id}`);
      console.log(`      Propietario: ${row.propietario || "N/A"}`);
      console.log(`      Tipo: ${row.tipo_edificacion || "N/A"}`);
      console.log(`      Comunidad: ${row.nombre_comunidad_indigena || row.comunidad_indigena || "N/A"}`);
      console.log(`      Agua: ${row.tiene_agua_col || "N/A"}`); // Usar el alias
      console.log(`      Suministro: ${row.suministro_agua || "N/A"}`);
      console.log(`      Fecha: ${row.fecha_creacion ? new Date(row.fecha_creacion).toLocaleDateString() : "N/A"}`);
      console.log("");
    });
    // --- Fin de Opcional ---

    // Paso 3: Retorna el objeto de estadísticas generales con los nombres de propiedades
    // que tu frontend (components/stats-client.tsx) espera.
    return {
      total: processedStats.totalRecords,
      conAgua: processedStats.withWater,
      sinAgua: processedStats.withoutWater, // Si el frontend lo necesita
      comunidades: processedStats.indigenousCommunities,
      tiposEdificacion: processedStats.buildingTypes,
      // Si decidiste incluir los datos detallados arriba, los añadirías aquí:
      // communities: communityResult.rows,
      // buildingTypes: buildingResult.rows,
      // samples: sampleResult.rows,
    };

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Un error desconocido ocurrió al obtener estadísticas de la DB.";
    console.error("❌ Error en getRealStatsFromDB:", errorMessage, error);
    throw new Error(`Error en el servicio de estadísticas de la DB: ${errorMessage}`);
  }
  // Paso 4: ¡IMPORTANTE! Asegúrate de que no haya código extra aquí, como pool.end() o llamadas directas a la función.
}

/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/