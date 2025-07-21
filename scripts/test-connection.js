import { Pool } from "pg"

async function testConnection() {
  const pool = new Pool({
    host: "database-new-points-1.citcmwwmawde.us-east-1.rds.amazonaws.com",
    port: 5432,
    user: "postgres",
    database: "cmpc",
    password: process.env.DB_PASSWORD,
    ssl: {
      rejectUnauthorized: false,
    },
  })

  try {
    console.log("🔄 Probando conexión...")

    // Test básico de conexión
    const result = await pool.query("SELECT NOW(), version()")
    console.log("✅ Conexión exitosa!")
    console.log("📅 Fecha/hora del servidor:", result.rows[0].now)
    console.log("🗄️ Versión PostgreSQL:", result.rows[0].version.split(" ")[0])

    // Verificar si la tabla existe
    const tableCheck = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'puntos_mapa'
      )
    `)

    if (tableCheck.rows[0].exists) {
      console.log("✅ Tabla puntos_mapa encontrada")

      // Contar registros
      const countResult = await pool.query("SELECT COUNT(*) as count FROM puntos_mapa")
      console.log("📊 Total de registros:", countResult.rows[0].count)

      // Mostrar algunos campos de ejemplo
      const sampleResult = await pool.query(
        "SELECT id, propietario, tiene_agua, fecha_creacion FROM puntos_mapa LIMIT 3",
      )
      console.log("📋 Datos de ejemplo:")
      sampleResult.rows.forEach((row, index) => {
        console.log(
          `   ${index + 1}. ID: ${row.id}, Propietario: ${row.propietario || "N/A"}, Agua: ${row.tiene_agua || "N/A"}`,
        )
      })
    } else {
      console.log("❌ Tabla puntos_mapa NO encontrada")

      // Mostrar tablas disponibles
      const tablesResult = await pool.query(`
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        ORDER BY tablename
      `)
      console.log("📋 Tablas disponibles:")
      tablesResult.rows.forEach((row) => {
        console.log(`   - ${row.tablename}`)
      })
    }
  } catch (error) {
    console.error("❌ Error de conexión:", error.message)
  } finally {
    await pool.end()
  }
}

testConnection()
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/