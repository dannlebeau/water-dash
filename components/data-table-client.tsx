// components/data-table-client.tsx
"use client";

import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Eye, Droplets, MapPin, FileText, AlertCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Importa la interfaz RawMapPointData desde donde la hayas definido (ej. lib/database o components/charts)
// Esto es CRUCIAL para el tipado correcto de los datos de la tabla.
// Asumo que tu API /api/data devuelve un array de RawMapPointData.
import { RawMapPointData } from "../components/charts"; // Asegúrate de que esta ruta sea correcta

export function DataTableClient() {
  // 1. Tipado correcto para el estado 'data'
  const [data, setData] = useState<RawMapPointData[]>([]);
  const [loading, setLoading] = useState(true);
  // 2. Tipado correcto para el estado 'error'
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/data")
      .then((res) => {
        // Mejor manejo de errores HTTP
        if (!res.ok) {
          throw new Error(`Error HTTP: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then((result: { success: boolean; data?: RawMapPointData[]; error?: string }) => {
        // 3. Verifica la propiedad 'success' del payload JSON
        if (result.success && result.data) {
          setData(result.data);
        } else {
          // Si la API devuelve 'success: false', usa su mensaje de error
          setError(result.error || "Error desconocido al obtener datos de la tabla.");
        }
      })
      .catch((err: unknown) => { // 4. Tipado robusto del error capturado
        const errorMessage = err instanceof Error ? err.message : "Un error inesperado ocurrió al conectar con la API.";
        console.error("Error fetching table data:", errorMessage, err); // Log más detallado
        setError(`Error de carga de datos: ${errorMessage}`); // Mensaje más amigable para el usuario
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 bg-muted rounded animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            Error cargando datos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    // Podrías añadir un estado para diferenciar entre "sin datos" y "cargando inicialmente"
    // Pero para tablas vacías después de una carga exitosa, este mensaje es adecuado.
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Droplets className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No se encontraron datos</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Propietario</TableHead>
            <TableHead>Comunidad Indígena</TableHead>
            <TableHead>Tipo Edificación</TableHead>
            <TableHead>Tiene Agua</TableHead>
            <TableHead>Suministro</TableHead>
            {/*}
            <TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acciones</TableHead>*/}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            // Es buena práctica asegurarse de que 'key' sea único y estable, 'row.id' es ideal.
            <TableRow key={row.id}>
              <TableCell className="font-medium">{row.id_externo}</TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">{row.propietario || "Sin propietario"}</div>
                  {row.nombre_agrupacion && row.nombre_agrupacion !== row.propietario && (
                    <div className="text-xs text-muted-foreground">{row.nombre_agrupacion}</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {row.nombre_comunidad_indigena || row.comunidad_indigena || "Sin especificar"}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {row.tipo_edificacion || "No especificado"}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant={row.tiene_agua === "Sí" ? "default" : "secondary"}
                  className={row.tiene_agua === "Sí" ? "bg-blue-100 text-blue-800" : "bg-red-100 text-red-800"}
                >
                  <Droplets className="h-3 w-3 mr-1" />
                  {row.tiene_agua === "Sí" ? "Sí" : "No"}
                </Badge>
              </TableCell>
              
              <TableCell className="text-sm">{row.suministro_agua || "-"}</TableCell>
            
            {/*
              <TableCell className="text-sm">
                {/* 5. Mejora en el manejo de fechas nulas }
                {row.fecha_creacion
                  ? new Date(row.fecha_creacion).toLocaleDateString("es-CL", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "-"}
              </TableCell>
            
              
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      Ver detalles
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <MapPin className="mr-2 h-4 w-4" />
                      Ver ubicación
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <FileText className="mr-2 h-4 w-4" />
                      Ver observaciones
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            */}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/