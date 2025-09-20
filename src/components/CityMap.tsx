'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

interface CityMapProps {
  latitude: number;
  longitude: number;
  cityName: string;
  country: string;
}

// Fix default marker icons
delete ((L.Icon.Default.prototype as unknown) as { _getIconUrl?: string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

// CityMap.tsx (no changes needed)
export default function CityMap({ latitude, longitude, cityName, country }: CityMapProps) {
  return (
    <MapContainer
      center={[latitude, longitude]}
      zoom={14}
      scrollWheelZoom
      className="w-[400px] h-[400px] rounded-full"
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
      <Marker position={[latitude, longitude]}>
        <Popup>{cityName}, {country}</Popup>
      </Marker>
    </MapContainer>
  );
}
