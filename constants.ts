// In a real app, this comes from import.meta.env.VITE_API_BASE_URL
// We default to localhost for development if not set, but the code is ready for env vars.
export const API_BASE_URL = 'http://localhost:8000';

export const STATUS_COLORS = {
  VERIFIED: 'bg-green-100 text-green-700 border-green-200',
  FLAGGED: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  FAILED: 'bg-red-100 text-red-700 border-red-200',
  PENDING: 'bg-gray-100 text-gray-600 border-gray-200',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 border-blue-200 animate-pulse',
};

export const MOCK_DELAY_MS = 800; // Simulated network delay