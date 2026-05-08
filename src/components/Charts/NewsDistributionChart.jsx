import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function NewsDistributionChart({ articlesByCategory, onCategorySelect }) {
  const isDark = document.documentElement.classList.contains('dark');
  const textColor = isDark ? '#9ca3af' : '#6b7280';

  const categories = Object.keys(articlesByCategory);
  const dataPoints = categories.map(cat => articlesByCategory[cat]?.length || 0);

  const data = {
    labels: categories.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
    datasets: [
      {
        data: dataPoints,
        backgroundColor: [
          '#3b82f6', // blue (technology)
          '#10b981', // green (science)
          '#f59e0b', // yellow (world)
          '#ef4444', // red (health)
          '#8b5cf6', // purple (entertainment)
        ],
        borderColor: isDark ? '#1f2937' : '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: textColor,
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        titleColor: isDark ? '#ffffff' : '#111827',
        bodyColor: isDark ? '#e5e7eb' : '#374151',
        borderColor: isDark ? '#374151' : '#e5e7eb',
        borderWidth: 1,
      },
    },
    onClick: (event, elements) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        onCategorySelect(categories[index]);
      }
    },
    cutout: '70%',
  };

  return <Doughnut data={data} options={options} />;
}
