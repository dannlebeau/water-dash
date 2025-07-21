"use client"

import { useState, useEffect } from "react"

// 1. Define an interface that matches the structure of data returned by /api/stats
interface StatsApiResponseData {
  totalRecords: number;
  withWater: number;    // Corresponds to your 'conAgua' in the chart component
  withoutWater: number; // Corresponds to your 'sinAgua' in the chart component
  indigenousCommunities: number;
  buildingTypes: number;
  // Add other properties if your API returns them and you need them here
}

// 2. Define an interface for the raw data from /api/data, if BuildingTypeChart still uses it directly
export interface RawMapPointData {
  id: number;
  propietario: string;
  tipo_edificacion: string;
  nombre_agrupacion: string; // Or nombre_comunidad_indigena
  comunidad_indigena: string | null;
  nombre_comunidad_indigena: string | null;
  tiene_agua: "Sí" | "No";
  suministro_agua: string | null;
  observaciones: string;
  fecha_creacion: string;
  id_externo: string;
  origen: string;
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/
// Interface for the processed data in BuildingTypeChart
interface BuildingChartItem {
  tipo: string;
  total: number;
  conAgua: number;
  sinAgua: number;
  percentage: number;
}


export function WaterDistributionChart() {
  const [data, setData] = useState<StatsApiResponseData | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          const apiData = result.data;
          setData({
            totalRecords: apiData.total,
            withWater: apiData.conAgua,
            withoutWater: apiData.sinAgua,
            indigenousCommunities: apiData.comunidades,
            buildingTypes: apiData.tiposEdificacion,
          });
        } else {
          console.error("Failed to fetch stats data:", result.error);
        }
      })
      .catch(error => console.error("Error fetching water distribution data:", error));
  }, []);

  if (!data) {
    return <div className="h-40 bg-muted rounded flex items-center justify-center animate-pulse">Cargando gráfico...</div>;
  }

  const total = data.withWater + data.withoutWater;
  const conAguaPercent = total > 0 ? (data.withWater / total) * 100 : 0;
  const sinAguaPercent = total > 0 ? (data.withoutWater / total) * 100 : 0;

  return (
    <div className="h-40 flex flex-col justify-center space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          Con agua: {data.withWater} ({conAguaPercent.toFixed(1)}%)
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-6">
        <div
          className="bg-blue-500 h-6 rounded-full transition-all duration-500"
          style={{ width: `${conAguaPercent}%` }}
        ></div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded"></div>
          Sin agua: {data.withoutWater} ({sinAguaPercent.toFixed(1)}%)
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-6">
        <div
          className="bg-red-500 h-6 rounded-full transition-all duration-500"
          style={{ width: `${sinAguaPercent}%` }}
        ></div>
      </div>
    </div>
  );
}


export function BuildingTypeChart() {
  const [data, setData] = useState<BuildingChartItem[]>([]);

  useEffect(() => {
    fetch("/api/data")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((result) => {
        if (result.success) {
          const rawData = result.data as RawMapPointData[];

          const grouped: { [key: string]: { total: number; conAgua: number } } = {};

          rawData.forEach((item) => {
            const tipo = item.tipo_edificacion?.trim() || "Sin especificar";
            if (!grouped[tipo]) {
              grouped[tipo] = { total: 0, conAgua: 0 };
            }
            grouped[tipo].total++;

            // FIX aquí:
            if (item.tiene_agua?.toLowerCase().trim() === "sí") {
              grouped[tipo].conAgua++;
            }
          });

          const chartData: BuildingChartItem[] = Object.entries(grouped).map(([tipo, stats]) => ({
            tipo,
            total: stats.total,
            conAgua: stats.conAgua,
            sinAgua: stats.total - stats.conAgua,
            percentage: stats.total > 0 ? (stats.conAgua / stats.total) * 100 : 0,
          }));

          setData(chartData);
        } else {
          console.error("Failed to fetch building types data:", result.error);
        }
      })
      .catch((error: unknown) => {
        console.error("Error fetching building types data:", error);
      });
  }, []);

  if (data.length === 0) {
    return (
      <div className="h-40 bg-muted rounded flex items-center justify-center animate-pulse">
        Cargando gráfico...
      </div>
    );
  }

  return (
    <div className="h-40 space-y-3 overflow-y-auto">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{item.tipo}</span>
            <span className="text-muted-foreground">
              {item.conAgua}/{item.total} ({item.percentage.toFixed(0)}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${item.percentage}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/