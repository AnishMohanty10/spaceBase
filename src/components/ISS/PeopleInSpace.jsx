import React from 'react';
import { Users, Rocket } from 'lucide-react';

export default function PeopleInSpace({ astronauts }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400">
          <Users className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold">Crew Aboard ISS</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {astronauts?.number || 0} currently in space
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {astronauts?.people?.length > 0 ? (
          <ul className="space-y-3">
            {astronauts.people.map((person, idx) => (
              <li 
                key={idx}
                className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/50"
              >
                <div className="bg-white dark:bg-gray-800 p-2 rounded-full shadow-sm">
                  <Rocket className="w-4 h-4 text-gray-400" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{person.name}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">{person.craft}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            Fetching crew data...
          </div>
        )}
      </div>
    </div>
  );
}
