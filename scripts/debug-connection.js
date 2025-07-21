import { Pool } from "pg"

async function debugConnection() {
  console.log("🔍 DIAGNÓSTICO DE CONEXIÓN")
  console.log("=".repeat(50))

  // Probar diferentes configuraciones
  const configs = [
    {
      name: "Configuración 1 (cmpc)",
      config: {
        host: "database-new-points-1.citcmwwmawde.us-east-1.rds.amazonaws.com",
        port: 5432,
        user: "postgres",
        database: "cmpc",
        password: process.env.DB_PASSWORD,
        ssl: { rejectUnauthorized: false },
      },
    },
    {
      name: "Configuración 2 (database-water-1)",
      config: {
        host: "database-new-points-1.citcmwwmawde.us-east-1.rds.amazonaws.com",
        port: 5432,
        user: "postgres",
        database: "database-water-1",
        //password:
        ssl: { rejectUnauthorized: false },
      },
    },
  ]

  for (const { name, config } of configs) {
    console.log(`\n🧪 Probando ${name}...`)

    const pool = new Pool(config)

    try {
      // Test básico de conexión
      const result = await pool.query("SELECT NOW() as current_time, current_database() as db_name")
      console.log(`✅ Conexión exitosa a: ${result.rows[0].db_name}`)

      // Listar todas las tablas
      const tablesResult = await pool.query(`
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        ORDER BY tablename
      `)

      console.log(`📋 Tablas encontradas (${tablesResult.rows.length}):`)
      tablesResult.rows.forEach((row) => {
        console.log(`   - ${row.tablename}`)
      })

      // Buscar tabla puntos_mapa específicamente
      const puntosMapaExists = tablesResult.rows.some((row) => row.tablename === "puntos_mapa")

      if (puntosMapaExists) {
        console.log(`✅ Tabla 'puntos_mapa' encontrada`)

        // Contar registros
        const countResult = await pool.query("SELECT COUNT(*) as count FROM puntos_mapa")
        console.log(`📊 Registros en puntos_mapa: ${countResult.rows[0].count}`)

        // Mostrar estructura de la tabla
        const structureResult = await pool.query(`
          SELECT column_name, data_type 
          FROM information_schema.columns 
          WHERE table_name = 'puntos_mapa' 
          ORDER BY ordinal_position
        `)

        console.log(`🏗️ Estructura de puntos_mapa:`)
        structureResult.rows.forEach((row) => {
          console.log(`   - ${row.column_name} (${row.data_type})`)
        })
      } else {
        console.log(`❌ Tabla 'puntos_mapa' NO encontrada`)
      }
    } catch (error) {
      console.log(`❌ Error con ${name}:`, error.message)
    } finally {
      await pool.end()
    }
  }

  const result = await pool.query(`
  SELECT 
    COUNT(*) as total, 
    COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as con_agua,
    COUNT(CASE WHEN tiene_agua = 'No' THEN 1 END) as sin_agua,
    COUNT(DISTINCT comunidad_indigena) as comunidades,
    COUNT(DISTINCT tipo_edificacion) as tipos_edificacion,
    ST_X(geom) as longitud,
    ST_Y(geom) as latitud
  FROM puntos_mapa
  LIMIT 5
`);
console.log(result.rows);


  console.log("\n" + "=".repeat(50))
  console.log("🎯 CONCLUSIÓN:")
  console.log("Revisa los resultados arriba para identificar:")
  console.log("1. ¿Qué configuración funciona?")
  console.log("2. ¿Existe la tabla 'puntos_mapa'?")
  console.log("3. ¿Cuál es el nombre correcto de la tabla?")
}

debugConnection()
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/