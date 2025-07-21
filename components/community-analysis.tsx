import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Users, Building2 } from "lucide-react"
// **** IMPORT YOUR INTERFACES ALONG WITH THE FUNCTIONS ****
import { getCommunityStats, getBuildingTypeStats, CommunityStat, BuildingStat } from "@/lib/database"

export async function CommunityAnalysis() {
  // TypeScript will now correctly infer the types of communityStats and buildingStats
  // because getCommunityStats and getBuildingTypeStats are typed in lib/database.ts
  const communityStats = await getCommunityStats()
  const buildingStats = await getBuildingTypeStats()

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-green-600" />
            Comunidades Indígenas
          </CardTitle>
          <CardDescription>Acceso a agua por comunidad</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* **** FIX: Explicitly type 'community' parameter **** */}
          {communityStats.slice(0, 5).map((community: CommunityStat, index: number) => {
            // TypeScript now knows community has with_water and total_points
            const waterPercentage = Math.round((community.with_water / community.total_points) * 100)
            return (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {/* Use nombre_comunidad_indigena if available, fallback to comunidad_indigena */}
                      {community.nombre_comunidad_indigena || community.comunidad_indigena}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {community.total_points} puntos
                    </Badge>
                  </div>
                  <span className="text-sm text-muted-foreground">{waterPercentage}%</span>
                </div>
                <Progress value={waterPercentage} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{community.with_water} con agua</span>
                  {/* **** FIX: Use 'community.without_water' which is calculated in lib/database **** */}
                  <span>{community.without_water} sin agua</span>
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-orange-600" />
            Tipos de Edificación
          </CardTitle>
          <CardDescription>Distribución por tipo de construcción</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* **** FIX: Explicitly type 'building' parameter **** */}
          {buildingStats.slice(0, 5).map((building: BuildingStat, index: number) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{building.tipo_edificacion}</span>
                  <Badge variant="outline" className="text-xs">
                    {building.total} total
                  </Badge>
                </div>
                {/* **** FIX: Use 'building.water_percentage' as calculated in lib/database **** */}
                <span className="text-sm text-muted-foreground">{building.water_percentage}%</span>
              </div>
              {/* **** FIX: Use 'building.water_percentage' **** */}
              <Progress value={building.water_percentage} className="h-2" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{building.with_water} con agua</span>
                {/* Calculate sin agua directly from returned 'total' and 'with_water' */}
                <span>{building.total - building.with_water} sin agua</span>
              </div>
            </div>
          ))}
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