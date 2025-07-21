"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Droplets, Building, Users, MapPin, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StatsApiResponseData {
  total: number;
  conAgua: number;
  sinAgua: number;
  comunidades: number;
  tiposEdificacion: number;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  debug?: Record<string, unknown>;
}

export function StatsClient() {
  const [stats, setStats] = useState<StatsApiResponseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<Record<string, unknown> | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDebugInfo(null);

    try {
      const response = await fetch("/api/stats");

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`HTTP error! Status: ${response.status} ${response.statusText}. Response body: ${errorBody.substring(0, 100)}`);
      }

      const text = await response.text();

      let data: ApiResponse<StatsApiResponseData>;

      try {
        data = JSON.parse(text);
      } catch (parseError: unknown) {
        const parseErrorMessage = parseError instanceof Error ? parseError.message : String(parseError);
        throw new Error(`JSON Parse Error: ${parseErrorMessage}. Raw response: ${text.substring(0, 100)}`);
      }

      if (data.success) {
        setStats(data.data || null);
        setDebugInfo(data.debug || null);
      } else {
        setError(data.error || "Error desconocido reportado por la API.");
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(`Error al cargar datos: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid gap-4 md:grid-cols-1">
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              Error de Conexión
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded">{error}</div>
            <Button onClick={fetchStats} variant="outline" size="sm">
              Reintentar
            </Button>
            <details className="text-xs text-muted-foreground">
              <summary className="cursor-pointer">Ver detalles técnicos</summary>
              <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
                {JSON.stringify({ error: error, debugInfo: debugInfo }, null, 2)}
              </pre>
            </details>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>No se encontraron datos de estadísticas.</p>
        <Button onClick={fetchStats} variant="outline" size="sm" className="mt-4">
          Cargar de nuevo
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Puntos</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total || 0}</div>
            <p className="text-xs text-muted-foreground">Puntos registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Acceso a Agua</CardTitle>
            <Droplets className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.conAgua || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.conAgua / stats.total) * 100) : 0}% del total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Comunidades Indígenas</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.comunidades || 0}</div>
            <p className="text-xs text-muted-foreground">Comunidades registradas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tipos de Edificación</CardTitle>
            <Building className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.tiposEdificacion || 0}</div>
            <p className="text-xs text-muted-foreground">Tipos diferentes</p>
          </CardContent>
        </Card>
      </div>

      {debugInfo && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-sm">Información de Debug</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/