import type { IncomingMessage, ServerResponse } from 'node:http';

export default function mapsConfig(
  _request: IncomingMessage,
  response: ServerResponse
): void {
  const apiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_API_KEY ||
    '';

  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify({ apiKey }));
}
