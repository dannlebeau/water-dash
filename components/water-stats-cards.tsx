import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Droplets, Building, Users, MapPin } from "lucide-react"
import { getStats } from "@/lib/database"

export async function WaterStatsCards() {
  const stats = await getStats()
  // --- AÑADE ESTAS LÍNEAS DE DEPURACIÓN ---
  console.log('DEBUG: water-stats-cards - stats object:', stats);
  console.log('DEBUG: water-stats-cards - totalRecords type:', typeof stats.totalRecords, 'value:', stats.totalRecords);
  console.log('DEBUG: water-stats-cards - waterPoints type:', typeof stats.waterPoints, 'value:', stats.waterPoints);
  // ------------------------------------------

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total de Puntos</CardTitle>
          <MapPin className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalRecords.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Puntos registrados</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Con Acceso a Agua</CardTitle>
          <Droplets className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-600">{stats.waterPoints.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {stats.totalRecords > 0 ? Math.round((stats.waterPoints / stats.totalRecords) * 100) : 0}% del total
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Comunidades Indígenas</CardTitle>
          <Users className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.activeUsers.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Comunidades registradas</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tipos de Edificación</CardTitle>
          <Building className="h-4 w-4 text-orange-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-600">{stats.newUsersWeek.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">Tipos diferentes</p>
        </CardContent>
      </Card>
    </div>
  )
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/