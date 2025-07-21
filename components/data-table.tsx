import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Eye, Droplets, MapPin, FileText } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { getTableData } from "@/lib/database"

export async function DataTable() {
  const data = await getTableData()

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
            {/*<TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acciones</TableHead>*/}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.id}>
              <TableCell className="font-medium">{row.id}</TableCell>
              <TableCell>
                <div>
                  <div className="font-medium">{row.propietario || "Sin propietario"}</div>
                  {row.name && row.name !== row.propietario && (
                    <div className="text-xs text-muted-foreground">{row.name}</div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-sm">{row.location !== "Sin especificar" ? row.location : "-"}</div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="text-xs">
                  {row.tipo_edificacion || "No especificado"}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant={row.status === "active" ? "default" : "secondary"}
                  className={row.status === "active" ? "bg-blue-100 text-blue-800" : "bg-red-100 text-red-800"}
                >
                  <Droplets className="h-3 w-3 mr-1" />
                  {row.status === "active" ? "Sí" : "No"}
                </Badge>
              </TableCell>
              <TableCell className="text-sm">{row.suministro_agua || "-"}</TableCell>
              <TableCell className="text-sm">
                {row.created_at ? new Date(row.created_at).toLocaleDateString() : "-"}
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
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {data.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <Droplets className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No se encontraron datos</p>
          <p className="text-sm">Verifica la conexión a la base de datos</p>
        </div>
      )}
    </div>
  )
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/