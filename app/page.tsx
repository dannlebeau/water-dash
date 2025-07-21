'use client'
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Database, RefreshCw, Search, Waves } from "lucide-react"
import { StatsClient } from "@/components/stats-client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataTableClient } from "@/components/data-table-client"
import { WaterDistributionChart, BuildingTypeChart } from "@/components/charts"
import { MapView } from "@/components/map-view"
import ClientMapWrapper from "@/components/ClientMap";
export default function Dashboard() {
  const [tableData, setTableData] = useState([])

  const fetchData = async () => {
    try {
      const res = await fetch("/api/data")
      const json = await res.json()
      if (json.success) {
        setTableData(json.data)
      } else {
        console.error("Error al obtener datos:", json.error)
      }
    } catch (error) {
      console.error("Error de red al obtener datos:", error)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Waves className="h-6 w-6 text-blue-600" />
              <h1 className="text-xl font-semibold">Dashboard Puntos de Agua</h1>
            </div>
            {/*
            <Badge variant="secondary" className="hidden sm:inline-flex">
              <Database className="h-3 w-3 mr-1" />
              puntos_mapa
            </Badge>*/}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar datos..." className="pl-8 w-[300px]" />
            </div>
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualizar
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-6">
        <div className="space-y-6">
          {/* Stats Cards */}
          <StatsClient />

          {/* Tabs */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Resumen</TabsTrigger>
              <TabsTrigger value="data">Datos</TabsTrigger>
              <TabsTrigger value="map">Mapa</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Resumen de Puntos de Agua</CardTitle>
                  <CardDescription>Análisis visual de los datos registrados</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-medium mb-4">Distribución por Acceso a Agua</h3>
                      <WaterDistributionChart />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium mb-4">Distribución por Tipo de Edificación</h3>
                      <BuildingTypeChart />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="data" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Tabla de Datos</CardTitle>
                  <CardDescription>Registros de infraestructura</CardDescription>
                </CardHeader>
                <CardContent>
                  <DataTableClient/> 
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="map" className="space-y-4">
              <ClientMapWrapper />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <script src="./assets/js/bloqueos.js"></script>
    </div>
  )
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/