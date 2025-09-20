'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

interface City {
	id: number;
	name: string;
	country: string;
	region: string;
}

interface SearchBarProps {
	onCitySelect?: (city: City) => void;
}

export default function SearchBar({ onCitySelect }: SearchBarProps) {
	const [query, setQuery] = useState('');
	const [cities, setCities] = useState<City[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [showDropdown, setShowDropdown] = useState(false);
	const searchRef = useRef<HTMLDivElement>(null);
	const router = useRouter();

	useEffect(() => {
		const searchCities = async () => {
			if (query.length < 2) {
				setCities([]);
				setShowDropdown(false);
				return;
			}

			setIsLoading(true);
			try {
				const response = await fetch(`/api/search-cities?name=${encodeURIComponent(query)}`);
				const data = await response.json();

				if (!response.ok) {
					if (data.code === 'RATE_LIMIT') {
						console.warn('Rate limit hit, showing cached results or empty');
						setCities([]);
						setShowDropdown(false);
						return;
					}
					throw new Error(data.error || 'Search failed');
				}

				setCities(data.data || []);
				setShowDropdown(true);
			} catch (error) {
				console.error('Search error:', error);
				setCities([]);
				setShowDropdown(false);
			} finally {
				setIsLoading(false);
			}
		};

		const timeoutId = setTimeout(searchCities, 500);
		return () => clearTimeout(timeoutId);
	}, [query]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
				setShowDropdown(false);
			}
		};
		document.addEventListener('mousedown', handleClickOutside);
		return () => document.removeEventListener('mousedown', handleClickOutside);
	}, []);

	const handleCitySelect = (city: City) => {
		setQuery(`${city.name}, ${city.country}`);
		setShowDropdown(false);

		if (onCitySelect) {
			onCitySelect(city);
		} else {
			router.push(`/city/${city.id}`);
		}
	};

	return (
		<div ref={searchRef} className="relative w-full max-w-md mx-auto">
			<div className="relative">
				<input
					type="text"
					value={query}
					onChange={(e) => setQuery(e.target.value)}
					placeholder="Search for a city..."
					className="w-full px-4 py-3 pr-10 text-gray-100 bg-[#2A2A2A] placeholder-gray-500 outline-none focus:ring-0"
				/>
				<div className="absolute inset-y-0 right-0 flex items-center pr-3">
					{isLoading ? (
						<div className="animate-spin h-5 w-5 border-2 border-gray-700 border-t-white rounded-full"></div>
					) : (
						<svg
							className="h-5 w-5 text-gray-400"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
							/>
						</svg>
					)}
				</div>
			</div>

			{showDropdown && cities.length > 0 && (
				<div className="absolute z-50 w-full mt-1 bg-[#323232] border border-gray-800 rounded-lg shadow-lg max-h-60 overflow-y-auto">
					{cities.map((city) => (
						<button
							key={city.id}
							onClick={() => handleCitySelect(city)}
							className="w-full px-4 py-3 text-left hover:bg-gray-900 focus:bg-gray-900 focus:outline-none border-b border-gray-800 last:border-b-0"
						>
							<div className="font-medium text-gray-100">{city.name}</div>
							<div className="text-sm text-gray-400">
								{city.region}, {city.country}
							</div>
						</button>
					))}
				</div>
			)}
		</div>
	);
}
