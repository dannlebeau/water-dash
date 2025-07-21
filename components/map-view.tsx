"use client"

import { useState, useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { Icon } from "leaflet"
import { Droplets, AlertCircle } from "lucide-react"
import L from "leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png"
import markerIcon from "leaflet/dist/images/marker-icon.png"
import markerShadow from "leaflet/dist/images/marker-shadow.png"

interface MapPoint {
  id: number;
  id_externo: number;
  latitud: number;
  longitud: number;
  propietario: string;
  tipo_edificacion: string;
  tiene_agua: "Sí" | "No";
  comunidad_indigena: "Sí" | "No";
  suministro_agua?: string;
}

export function MapView() {
  const [mapReady, setMapReady] = useState(false);
  const [data, setData] = useState<MapPoint[]>([]);
  const [geoData, setGeoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    delete (Icon.Default.prototype as any)._getIconUrl;
    Icon.Default.mergeOptions({
      iconUrl: markerIcon.src,
      iconRetinaUrl: markerIcon2x.src,
      shadowUrl: markerShadow.src,
    });
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/
    const fetchMapData = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/map-data");
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const result = await response.json();
        console.log("Datos recibidos del API:", result.data);
        if (result.success) {
          const parsedData = (result.data as MapPoint[]).map(point => ({
            ...point,
            latitud: parseFloat(String(point.latitud)),
            longitud: parseFloat(String(point.longitud)),
          }));
          setData(parsedData);
          setMapReady(true);
        } else {
          setError(result.error || "Failed to fetch map data.");
        }
      } catch (err: unknown) {
        console.error("Error fetching map data:", err);
        setError(err instanceof Error ? err.message : "An unknown error occurred.");
      } finally {
        setLoading(false);
      }
    };

    // Cargar GeoJSON
    const fetchGeoData = async () => {
      try {
        const response = await fetch("/geo/areas_relacionamiento.geojson");
        if (!response.ok) {
          throw new Error("No se pudo cargar el GeoJSON");
        }
        const geojson = await response.json();
        setGeoData(geojson);
      } catch (err) {
        console.error("Error al cargar la capa GeoJSON:", err);
      }
    };

    fetchMapData();
    fetchGeoData();
  }, []);

  const validPoints = data.filter(
    (p) =>
      typeof p.latitud === "number" &&
      !isNaN(p.latitud) &&
      typeof p.longitud === "number" &&
      !isNaN(p.longitud)
  );

  const center: [number, number] =
    validPoints.length > 0
      ? [
          validPoints.reduce((sum, p) => sum + p.latitud, 0) / validPoints.length,
          validPoints.reduce((sum, p) => sum + p.longitud, 0) / validPoints.length,
        ]
      : [-36.8201, -73.0443]; // Concepción, Chile

  const blueIcon = new Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  const redIcon = new Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
  });

  if (loading) {
    return (
      <div className="h-[500px] bg-muted rounded flex items-center justify-center animate-pulse">
        Cargando mapa...
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[500px] bg-red-100 text-red-700 rounded flex items-center justify-center p-4">
        Error al cargar los datos del mapa: {error}
      </div>
    );
  }

  if (!mapReady) {
    return (
      <div className="h-[500px] bg-muted rounded flex items-center justify-center">
        Preparando mapa...
      </div>
    );
  }

  return (
    <div className="h-[500px] rounded-lg overflow-hidden border">
      <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} className="z-0">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Capa GeoJSON */}
        {geoData && (
          <GeoJSON
            data={geoData}
            style={() => ({
              color: "#3388ff",
              //fillColor: "#3388ff",
              weight: 2,
              fillOpacity: 0,
            })}
            onEachFeature={(feature, layer) => {
              const etiqueta = feature.properties?.c_dsc_s_adm_pat || "Sector sin nombre";
              const etiqueta_1 = feature.properties?.c_nom_s_adm_pat || "Sector sin encargado";
              layer.bindPopup(`Sector: ${etiqueta}<br/>Encargado: ${etiqueta_1}`);
            }}

          />
        )}

        {/* Marcadores */}
        {validPoints.map((point) => (
          <Marker
            key={point.id}
            position={[point.latitud, point.longitud]}
            icon={point.tiene_agua === "Sí" ? blueIcon : redIcon}
          >
            <Popup>
              <div className="p-1">
                <div className="font-medium">ID:{point.id_externo}</div>
                <div className="font-medium">Propietario:{point.propietario}</div>
                <div className="font-medium">Comunidad Indigena:{point.comunidad_indigena}</div>
                <div className="text-sm">Tipo edificación:{point.tipo_edificacion}</div>
                <div className="text-sm mt-1 flex items-center gap-1">
                  {point.tiene_agua === "Sí" ? (
                    <>
                      <Droplets className="h-3 w-3 text-blue-600" />
                      <span className="text-blue-600">Con agua y el suministro es: {point.suministro_agua}</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-3 w-3 text-red-600" />
                      <span className="text-red-600">Sin agua</span>
                    </>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
/*
<!--
    Copyright © 2025 José Córdova-Fredes. Licencia Propietaria.  
    Prohibido el uso comercial no autorizado.  
    Prohibida la distribución sin autorización.   -->*/
