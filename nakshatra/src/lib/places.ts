/** Curated birth places with lat/lon and typical UTC offsets (no DST adjustment). */
export const PLACES = [
  { name: "Mumbai, India", latitude: 19.076, longitude: 72.8777, timezoneOffset: 5.5 },
  { name: "Delhi, India", latitude: 28.6139, longitude: 77.209, timezoneOffset: 5.5 },
  { name: "Bengaluru, India", latitude: 12.9716, longitude: 77.5946, timezoneOffset: 5.5 },
  { name: "Chennai, India", latitude: 13.0827, longitude: 80.2707, timezoneOffset: 5.5 },
  { name: "Kolkata, India", latitude: 22.5726, longitude: 88.3639, timezoneOffset: 5.5 },
  { name: "Hyderabad, India", latitude: 17.385, longitude: 78.4867, timezoneOffset: 5.5 },
  { name: "Pune, India", latitude: 18.5204, longitude: 73.8567, timezoneOffset: 5.5 },
  { name: "Ahmedabad, India", latitude: 23.0225, longitude: 72.5714, timezoneOffset: 5.5 },
  { name: "Jaipur, India", latitude: 26.9124, longitude: 75.7873, timezoneOffset: 5.5 },
  { name: "Kathmandu, Nepal", latitude: 27.7172, longitude: 85.324, timezoneOffset: 5.75 },
  { name: "Colombo, Sri Lanka", latitude: 6.9271, longitude: 79.8612, timezoneOffset: 5.5 },
  { name: "Dubai, UAE", latitude: 25.2048, longitude: 55.2708, timezoneOffset: 4 },
  { name: "London, UK", latitude: 51.5074, longitude: -0.1278, timezoneOffset: 0 },
  { name: "New York, USA", latitude: 40.7128, longitude: -74.006, timezoneOffset: -5 },
  { name: "San Francisco, USA", latitude: 37.7749, longitude: -122.4194, timezoneOffset: -8 },
  { name: "Toronto, Canada", latitude: 43.6532, longitude: -79.3832, timezoneOffset: -5 },
  { name: "Singapore", latitude: 1.3521, longitude: 103.8198, timezoneOffset: 8 },
  { name: "Sydney, Australia", latitude: -33.8688, longitude: 151.2093, timezoneOffset: 10 },
] as const;

export function findPlace(name: string) {
  return PLACES.find((p) => p.name === name);
}
