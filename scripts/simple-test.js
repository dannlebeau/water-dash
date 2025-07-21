import { Pool } from "pg"

async function simpleTest() {
  console.log("🔄 Probando conexión simple...")

  const pool = new Pool({
    host: "database-new-points-1.citcmwwmawde.us-east-1.rds.amazonaws.com",
    port: 5432,
    user: "postgres",
    database: "cmpc",
    password: process.env.DB_PASSWORD,
    ssl: { rejectUnauthorized: false },
  })

  try {
    // Test 1: Conexión básica
    console.log("1️⃣ Probando conexión básica...")
    const timeResult = await pool.query("SELECT NOW()")
    console.log("✅ Conexión exitosa:", timeResult.rows[0].now)

    // Test 2: Verificar tabla
    console.log("\n2️⃣ Verificando tabla puntos_mapa...")
    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'puntos_mapa'
      )
    `)
    console.log("✅ Tabla existe:", tableExists.rows[0].exists)

    // Test 3: Contar registros
    console.log("\n3️⃣ Contando registros...")
    const countResult = await pool.query("SELECT COUNT(*) FROM puntos_mapa")
    console.log("✅ Total registros:", countResult.rows[0].count)

    // Test 4: Obtener datos de ejemplo
    console.log("\n4️⃣ Obteniendo datos de ejemplo...")
    const sampleResult = await pool.query(`
      SELECT id, propietario, tiene_agua, tipo_edificacion 
      FROM puntos_mapa 
      LIMIT 3
    `)

    console.log("✅ Datos de ejemplo:")
    sampleResult.rows.forEach((row, i) => {
      console.log(
        `   ${i + 1}. ID: ${row.id}, Propietario: ${row.propietario || "N/A"}, Agua: ${row.tiene_agua || "N/A"}`,
      )
    })

    // Test 5: Estadísticas básicas
    console.log("\n5️⃣ Calculando estadísticas...")
    const statsResult = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN tiene_agua = 'Sí' THEN 1 END) as con_agua,
        COUNT(CASE WHEN tiene_agua = 'No' THEN 1 END) as sin_agua,
        COUNT(DISTINCT comunidad_indigena) as comunidades,
        COUNT(DISTINCT tipo_edificacion) as tipos_edificacion
      FROM puntos_mapa
    `)

    const stats = statsResult.rows[0]
    console.log("✅ Estadísticas:")
    console.log(`   Total: ${stats.total}`)
    console.log(`   Con agua: ${stats.con_agua}`)
    console.log(`   Sin agua: ${stats.sin_agua}`)
    console.log(`   Comunidades: ${stats.comunidades}`)
    console.log(`   Tipos edificación: ${stats.tipos_edificacion}`)
  } catch (error) {
    console.error("❌ Error:", error.message)
    console.error("❌ Código de error:", error.code)
  } finally {
    await pool.end()
  }
}

simpleTest()
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/