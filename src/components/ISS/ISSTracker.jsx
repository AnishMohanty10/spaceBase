import React from 'react';
import { Navigation, Compass, MapPin, Gauge, RefreshCw } from 'lucide-react';
import Spinner from '../UI/Spinner';
import PeopleInSpace from './PeopleInSpace';
import SpeedChart from '../Charts/SpeedChart';
import ISSMap from './ISSMap';

export default function ISSTracker({
  currentPosition,
  speedHistory,
  currentSpeed,
  locationName,
  astronauts,
  isLoading,
  error,
  manualRefresh,
  positions
}) {
  return (
    <div className="space-y-6">
      {/* Header & Metrics */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Navigation className="text-primary dark:text-primary-dark" />
            Live Telemetry
          </h2>
          <button
            onClick={manualRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            icon={<Compass className="text-purple-500" />}
            label="Latitude"
            value={currentPosition ? currentPosition.lat.toFixed(6) : '--'}
            unit="°"
          />
          <MetricCard
            icon={<Compass className="text-blue-500" />}
            label="Longitude"
            value={currentPosition ? currentPosition.lng.toFixed(6) : '--'}
            unit="°"
          />
          <MetricCard
            icon={<Gauge className="text-orange-500" />}
            label="Speed"
            value={currentSpeed ? currentSpeed.toFixed(0) : '--'}
            unit="km/h"
          />
          <MetricCard
            icon={<MapPin className="text-green-500" />}
            label="Location"
            value={locationName}
            unit=""
            valueClass="text-lg"
          />
        </div>
      </div>

      {/* Map & Astos Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden h-[400px]">
          {positions && positions.length > 0 ? (
            <ISSMap positions={positions} currentPosition={currentPosition} currentSpeed={currentSpeed} />
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-50 dark:bg-gray-900">
              <Spinner />
            </div>
          )}
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-[400px]">
          <PeopleInSpace astronauts={astronauts} />
        </div>
      </div>

      {/* Speed Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Gauge className="w-5 h-5 text-gray-500" />
          Speed History
        </h3>
        <div className="h-64">
          {speedHistory && speedHistory.length > 0 ? (
            <SpeedChart speedHistory={speedHistory} />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400">
              Collecting speed data...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, unit, valueClass = "text-2xl" }) {
  return (
    <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-center items-start">
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">
        {icon}
        {label}
      </div>
      <div className={`font-bold text-gray-900 dark:text-white flex items-baseline gap-1 ${valueClass}`}>
        {value}
        {unit && <span className="text-sm font-normal text-gray-500">{unit}</span>}
      </div>
    </div>
  );
}
