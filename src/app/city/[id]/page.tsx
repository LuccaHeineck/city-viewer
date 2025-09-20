'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import SearchBar from '@/components/SearchBar';
import ReactCountryFlag from "react-country-flag";
import { FiUsers, FiClock, FiChevronUp, FiThermometer } from 'react-icons/fi';
import dynamic from 'next/dynamic';

const CityMap = dynamic(() => import('@/components/CityMap'), { ssr: false });

interface CityDetails {
  id: number;
  name: string;
  country: string;
  countryCode: string;
  region: string;
  population: number;
  elevationMeters?: number;
  idh?: number;
  temperature?: number;
  timezone: string;
  latitude: number;
  longitude: number;
}

export default function CityPage() {
  const params = useParams();
  const router = useRouter();
  const [city, setCity] = useState<CityDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Fetch city details
  useEffect(() => {
    const fetchCityDetails = async () => {
      try {
        const response = await fetch(`/api/city/${params.id}`);
        const result = await response.json();

        if (!response.ok) {
          setError(result.error || 'Failed to fetch city details');
          return;
        }

        setCity(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchCityDetails();
  }, [params.id]);

  // Update local time every second
  useEffect(() => {
    if (!city || !city.timezone) return;

    const interval = setInterval(() => {
      setCurrentTime(getLocalTime(city.timezone));
    }, 1000);

    return () => clearInterval(interval);
  }, [city]);

  const getLocalTime = (timezone: string) => {
    try {
      const tz = timezone.replace('__', '/');
      return new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: tz,
      }).format(new Date());
    } catch {
      return 'N/A';
    }
  };

  interface CityOption {
  id: number;
  name: string;
}

  const handleCitySelect = (selectedCity: CityOption) => {
    router.push(`/city/${selectedCity.id}`);
  };

  if (loading) return <div className="flex justify-center items-center min-h-screen text-white">Loading...</div>;
  if (error || !city) return <div className="text-center text-white mt-20">{error || 'City not found'}</div>;

  return (
    <div className="min-h-screen flex flex-col justify-start text-white p-6 items-center">
      <SearchBar onCitySelect={handleCitySelect} />

      <div className="mt-50 flex w-full max-w-7xl gap-10 items-center">
        <div>
          {city && (
            <CityMap
              latitude={city.latitude}
              longitude={city.longitude}
              cityName={city.name}
              country={city.country}
            />
          )}
        </div>
  
        {/* City info */}
        <div className="w-1/2 flex flex-col gap-6 ml-8">
          <div className="flex flex-col gap-2 mb-12">
            <h1 className="text-5xl font-bold">{city.name}</h1>
            <p className="text-3xl flex items-center gap-4">
              {city.region}, {city.country}
              {city.countryCode && (
                <ReactCountryFlag
                  countryCode={city.countryCode}
                  svg
                  style={{ width: '1.5em', height: '1.5em' }}
                  title={city.country}
                />
              )}
            </p>
          </div>

          <div className="text-2xl flex flex-col gap-3">
            {city.population && (
              <div className="flex items-center gap-2">
                <FiUsers className="text-white text-xl" /> {city.population.toLocaleString()}
              </div>
            )}
            {city.elevationMeters && (
              <div className="flex items-center gap-2">
                <FiChevronUp className="text-white text-xl" /> {city.elevationMeters} m
              </div>
            )}
            {city.temperature && (
              <div className="flex items-center gap-2">
                <FiThermometer className="text-white text-xl" /> {city.temperature}°
              </div>
            )}
            {city.timezone && (
              <div className="flex items-center gap-2">
                <FiClock className="text-white text-xl" /> {currentTime}
              </div>
            )}
            {city.idh && <div>IDH {city.idh.toFixed(3)}</div>}
          </div>

        </div>
      </div>
    </div>
  );
}
