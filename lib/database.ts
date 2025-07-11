// File: lib/database.ts

import { Pool, QueryResult } from "pg";

// --- Database Configuration ---
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});


//export const pool = new Pool({
//  host: process.env.DB_HOST,
//  port: 5432,
//  user: "postgres",
//  password: process.env.DB_PASSWORD,
//  database: process.env.DB_NAME,
//  ssl: {
//    rejectUnauthorized: false,
//  },
//});
console.log("🧪 Verificando conexión con la base...");
const prueba = await pool.query("SELECT COUNT(*) FROM puntos_mapa");
console.log("✅ Conectado. Total registros:", prueba.rows[0].count);


export interface StatsData {
  totalRecords: number;
  newRecordsToday: number; // This is a mock value
  waterPoints: number;    // Renamed to be more descriptive based on query (corresponds to 'with_water')
  activePoints: number;    // Assuming this also maps to 'with_water'; consider if this is redundant or needs a distinct meaning.
  activeUsers: number;     // Maps to indigenous_communities
  newUsersWeek: number;    // Maps to building_types
}

export interface TableRowData {
  id: number;
  name: string;
  location: string;
  status: 'active' | 'inactive';
  created_at: string; // ISO 8601 string format
  propietario: string | null;
  tipo_edificacion: string | null;
  comunidad_indigena: string | null;
  suministro_agua: string | null;
  observaciones: string | null;
  origen: string | null;
  id_externo: string | null; // Added based on your query in getTableData
  tiene_agua: string | null;
}

export interface RecentActivityItem {
  type: 'create' | 'update'; // Based on your logic
  description: string;
  timestamp: string; // Localized date string
  table: string;
}

export interface CommunityStat {
  comunidad_indigena: string | null;
  nombre_comunidad_indigena: string | null;
  total_points: number;
  with_water: number;
  without_water: number; // Directly returned from the query
}

export interface BuildingStat {
  tipo_edificacion: string | null; // Can be null if not specified
  total: number;
  with_water: number;
  water_percentage: number; // This is calculated in the SQL query
}

export interface TableSchemaColumn {
  column_name: string;
  data_type: string;
  is_nullable: 'YES' | 'NO';
  column_default: string | null;
}

export interface DbTableInfo {
  tablename: string;
  schemaname: string;
  tableowner: string;
}


/**
 * Fetches general statistics for the dashboard.
 * @returns {Promise<StatsData>} General statistics.
 */
export async function getStats(): Promise<StatsData> {
  try {
    const totalRecordsQuery = `
      SELECT
        COUNT(*) as total_records,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as with_water,
        COUNT(CASE WHEN tiene_agua = 'No' THEN 1 END) as without_water,
        COUNT(DISTINCT comunidad_indigena) as indigenous_communities,
        COUNT(DISTINCT tipo_edificacion) as building_types
      FROM puntos_mapa
    `;
    const result: QueryResult = await pool.query(totalRecordsQuery);
    const stats = result.rows[0];

    return {
      totalRecords: Number(stats.total_records || 0),
      newRecordsToday: Math.floor(Math.random() * 20), // Mock data
      waterPoints: Number(stats.with_water || 0),
      activePoints: Number(stats.with_water || 0), // Assuming this maps to 'with_water'
      activeUsers: Number(stats.indigenous_communities || 0),
      newUsersWeek: Number(stats.building_types || 0),
    };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred fetching stats.";
    console.error("Error fetching stats:", errorMessage, error); // Using errorMessage in the log
    return {
      totalRecords: 0,
      newRecordsToday: 0,
      waterPoints: 0,
      activePoints: 0,
      activeUsers: 0,
      newUsersWeek: 0,
    };
  }
}

/**
 * Fetches data for a general table display.
 * @returns {Promise<TableRowData[]>} An array of table rows.
 */
export async function getTableData(): Promise<TableRowData[]> {
  try {
    const query = `
      SELECT
        id,
        propietario,
        tipo_edificacion,
        -- agrupacion, -- Removed if not used, to optimize query
        nombre_agrupacion,
        comunidad_indigena,
        nombre_comunidad_indigena,
        tiene_agua,
        suministro_agua,
        observaciones,
        fecha_creacion,
        origen,
        ST_X(geom) AS longitud,
        ST_Y(geom) AS latitud,
        id_externo
      FROM puntos_mapa
      ORDER BY fecha_creacion DESC NULLS LAST
      --LIMIT 50
    `;
    const result = await pool.query(query);
    return result.rows.map((row) => ({
      id: row.id,
      name: row.nombre_agrupacion || row.propietario || `Punto ${row.id}`,
      location: row.nombre_comunidad_indigena || "Sin especificar",
      status: row.tiene_agua === "Sí" ? "active" : "inactive",
      created_at: row.fecha_creacion ? new Date(row.fecha_creacion).toISOString() : "N/A",
      propietario: row.propietario,
      tipo_edificacion: row.tipo_edificacion,
      comunidad_indigena: row.comunidad_indigena,
      suministro_agua: row.suministro_agua,
      observaciones: row.observaciones,
      origen: row.origen,
      id_externo: row.id_externo, // Included id_externo as per query
      tiene_agua: row.tiene_agua,
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred fetching table data.";
    console.error("Error fetching table data:", errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

/**
 * Fetches recent activity items.
 * @returns {Promise<RecentActivityItem[]>} An array of recent activities.
 */
export async function getRecentActivity(): Promise<RecentActivityItem[]> {
  try {
    const query = `
      SELECT
        id,
        propietario,
        tipo_edificacion,
        tiene_agua,
        fecha_creacion,
        origen
      FROM puntos_mapa
      WHERE fecha_creacion IS NOT NULL
      ORDER BY fecha_creacion DESC
      --LIMIT 10
    `;
    const result = await pool.query(query);
    return result.rows.map((row) => ({
      type: row.tiene_agua === "Sí" ? "create" : "update",
      description: `${row.tipo_edificacion || "Edificación"} - ${row.propietario || "Sin propietario"} ${row.tiene_agua === "Sí" ? "con acceso a agua" : "sin acceso a agua"}`,
      timestamp: row.fecha_creacion ? new Date(row.fecha_creacion).toLocaleDateString() : "Sin fecha",
      table: "water_points", // This seems to be a fixed value
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred fetching recent activity.";
    console.error("Error fetching recent activity:", errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

/**
 * Fetches statistics by indigenous community.
 * @returns {Promise<CommunityStat[]>} An array of community statistics.
 */
export async function getCommunityStats(): Promise<CommunityStat[]> {
  try {
    const query = `
      SELECT
        comunidad_indigena,
        nombre_comunidad_indigena,
        COUNT(*) as total_points,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as with_water,
        COUNT(CASE WHEN tiene_agua = 'No' THEN 1 END) as without_water
      FROM puntos_mapa
      WHERE comunidad_indigena IS NOT NULL OR nombre_comunidad_indigena IS NOT NULL
      GROUP BY comunidad_indigena, nombre_comunidad_indigena
      ORDER BY total_points DESC
      --LIMIT 10
    `;
    // The query now returns 'without_water' directly, so we can cast to CommunityStat
    const result = await pool.query<CommunityStat>(query);

    return result.rows.map(row => ({
      ...row,
      total_points: Number(row.total_points),
      with_water: Number(row.with_water),
      without_water: Number(row.without_water), // Directly from the query now
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred fetching community stats.";
    console.error("Error fetching community stats:", errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

/**
 * Fetches statistics by building type.
 * @returns {Promise<BuildingStat[]>} An array of building statistics.
 */
export async function getBuildingTypeStats(): Promise<BuildingStat[]> {
  try {
    const query = `
      SELECT
        tipo_edificacion,
        COUNT(*) as total,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as with_water,
        ROUND(COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) * 100.0 / COUNT(*), 2) as water_percentage
      FROM puntos_mapa
      WHERE tipo_edificacion IS NOT NULL
      GROUP BY tipo_edificacion
      ORDER BY total DESC
    `;
    const result = await pool.query<BuildingStat>(query);

    return result.rows.map(row => ({
      ...row,
      total: Number(row.total),
      with_water: Number(row.with_water),
      water_percentage: Number(row.water_percentage),
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred fetching building type stats.";
    console.error("Error fetching building type stats:", errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

/**
 * Fetches the schema for a specific table.
 * @param tableName The name of the table.
 * @returns {Promise<TableSchemaColumn[]>} An array of column definitions.
 */
export async function getTableSchema(tableName: string): Promise<TableSchemaColumn[]> {
  try {
    const query = `
      SELECT
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_name = $1 AND table_schema = 'public'
      ORDER BY ordinal_position
    `;
    const result = await pool.query<TableSchemaColumn>(query, [tableName]);
    return result.rows;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : `An unknown error occurred fetching schema for table ${tableName}.`;
    console.error("Error fetching table schema:", errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

/**
 * Fetches records from a specific table.
 * @param tableName The name of the table.
 * @param limit The maximum number of records to fetch.
 * @returns {Promise<Record<string, unknown>[]>} An array of table records.
 */
export async function getTableRecords(tableName: string, limit = 100): Promise<Record<string, unknown>[]> {
  try {
    const query = `SELECT * FROM "${tableName}" LIMIT $1`;
    const result = await pool.query(query, [limit]);
    return result.rows; // Returns as 'Record<string, unknown>[]' for flexible schema
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : `An unknown error occurred fetching records from ${tableName}.`;
    console.error(`Error fetching records from ${tableName}:`, errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

/**
 * Tests the database connection.
 * @returns {Promise<boolean>} True if connection is successful, false otherwise.
 */
export async function testConnection(): Promise<boolean> {
  try {
    const result = await pool.query("SELECT NOW(), version()");
    console.log("Conexión exitosa:", result.rows[0]);
    return true;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred during database connection test.";
    console.error("Error de conexión:", errorMessage, error); // Using errorMessage in the log
    return false;
  }
}

/**
 * Fetches a list of all public tables in the database.
 * @returns {Promise<DbTableInfo[]>} An array of table information.
 */
export async function getAllTables(): Promise<DbTableInfo[]> {
  try {
    const query = `
      SELECT
        tablename,
        schemaname,
        tableowner
      FROM pg_tables
      WHERE schemaname = 'public'
      ORDER BY tablename
    `;
    const result = await pool.query<DbTableInfo>(query);
    return result.rows;
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred fetching all tables.";
    console.error("Error fetching tables:", errorMessage, error); // Using errorMessage in the log
    return [];
  }
}

export interface MapPoint {
  id: number;
  propietario: string | null;
  tipo_edificacion: string | null;
  comunidad_indigena: string | null;
  nombre_comunidad_indigena: string | null;
  tiene_agua: string | null;
  suministro_agua: string | null;
  observaciones: string | null;
  origen: string | null;
  id_externo: string | null;
  fecha_creacion: string | null;
  longitud: number;
  latitud: number;
}

export async function getMapPoints(limit = 100): Promise<MapPoint[]> {
  try {
    const query = `
      SELECT 
        id,
        propietario,
        tipo_edificacion,
        comunidad_indigena,
        nombre_comunidad_indigena,
        tiene_agua,
        suministro_agua,
        observaciones,
        origen,
        id_externo,
        fecha_creacion,
        ST_X(geom) AS longitud,
        ST_Y(geom) AS latitud
      FROM puntos_mapa
      WHERE geom IS NOT NULL
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    return result.rows.map(row => ({
      ...row,
      fecha_creacion: row.fecha_creacion ? new Date(row.fecha_creacion).toISOString() : null,
      longitud: Number(row.longitud),
      latitud: Number(row.latitud),
    }));
  } catch (error) {
    console.error("Error fetching map points:", error);
    return [];
  }
}
