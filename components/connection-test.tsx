// components/connection-test.tsx
"use client"; // ¡Ahora sí necesita ser un componente de cliente!

import { useState, useEffect, useCallback } from "react"; // Agrega useCallback
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Database, CheckCircle, XCircle, RefreshCw } from "lucide-react";

// Define la interfaz para la respuesta de tu nueva API
interface ConnectionStatusApiResponse {
  connectionStatus: "connecting" | "connected" | "error";
  tableExists: boolean;
  recordCount: number;
  errorMessage: string | null;
}

export function ConnectionTest() {
  const [status, setStatus] = useState<ConnectionStatusApiResponse>({
    connectionStatus: "connecting",
    tableExists: false,
    recordCount: 0,
    errorMessage: null,
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchConnectionStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/connection-status"); // Llama a tu API Route
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data: ConnectionStatusApiResponse = await response.json();
      setStatus(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "Error desconocido al verificar conexión.";
      console.error("Failed to fetch connection status from API:", msg, error);
      setStatus({
        connectionStatus: "error",
        tableExists: false,
        recordCount: 0,
        errorMessage: msg,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConnectionStatus(); // Ejecuta al montar el componente
  }, [fetchConnectionStatus]); // Se ejecutará solo una vez al inicio

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Estado de Conexión
        </CardTitle>
        <CardDescription>Verificación de la base de datos</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="text-center text-gray-500 animate-pulse">Cargando estado...</div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm">Conexión a PostgreSQL</span>
              <Badge
                variant={status.connectionStatus === "connected" ? "default" : "destructive"}
                className={status.connectionStatus === "connected" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
              >
                {status.connectionStatus === "connected" ? (
                  <CheckCircle className="h-3 w-3 mr-1" />
                ) : (
                  <XCircle className="h-3 w-3 mr-1" />
                )}
                {status.connectionStatus === "connected" ? "Conectado" : "Error"}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm">Tabla puntos_mapa</span>
              <Badge
                variant={status.tableExists ? "default" : "destructive"}
                className={status.tableExists ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}
              >
                {status.tableExists ? "Existe" : "No encontrada"}
              </Badge>
            </div>

            {status.tableExists && (
              <div className="flex items-center justify-between">
                <span className="text-sm">Registros totales</span>
                <Badge variant="outline">{status.recordCount.toLocaleString()}</Badge>
              </div>
            )}

            {status.errorMessage && (
                <p className="text-sm text-red-600">Detalle del error: {status.errorMessage}</p>
            )}
          </>
        )}

        <Button
          variant="outline"
          size="sm"
          className="w-full bg-transparent"
          onClick={fetchConnectionStatus} // Llama a la función al hacer clic
          disabled={isLoading}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          {isLoading ? "Verificando..." : "Verificar nuevamente"}
        </Button>
      </CardContent>
    </Card>
  );
}/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/