import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Register chart components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        color: '#FFFFFF',
      },
    },
    title: {
      display: true,
      text: 'Live Portfolio Performance',
      color: '#22C55E',
      font: {
        size: 22,
        weight: 'bold',
      },
    },
  },
  scales: {
    x: {
      ticks: { color: '#A1A1AA' },
      grid: { color: '#3F3F46' },
    },
    y: {
      ticks: {
        color: '#A1A1AA',
        callback: (value) => value.toLocaleString(),
      },
      grid: { color: '#3F3F46' },
    },
  },
};

export default function PortfolioChart() {
  const [ticker, setTicker] = useState('AAPL'); // Default ticker
  const [chartData, setChartData] = useState({
    labels: [],
    datasets: [
      {
        label: 'Stock Price',
        data: [],
        borderColor: '#22C55E',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
        fill: false,
      },
    ],
  });
  const [error, setError] = useState(null);

  // Fetch starter series from backend and plot
  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setError(null); // Clear any previous errors
        console.log('Fetching stock data for:', ticker);
        const res = await axios.get(`http://localhost:8000/api/v1/dashboard/graph?ticker=${ticker}`, {
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json'
          }
        });
        console.log('Received response:', res.data);
        // Expecting response: { x: [...dates], y: [...numbers], ... }
        const labels = Array.isArray(res.data.x) ? res.data.x : [];
        const data = Array.isArray(res.data.y) ? res.data.y : [];

        if (!cancelled) {
          setChartData((prev) => ({
            ...prev,
            labels,
            datasets: [{ 
              ...prev.datasets[0], 
              data,
              label: `${ticker.toUpperCase()} Price` 
            }],
          }));
        }
      } catch (e) {
        console.error('Failed to fetch starter series:', e.response?.data || e.message || e);
        setError(e.response?.data?.message || 'Failed to load portfolio data. Please try again later.');
        // keep empty chartData as fallback
      }
    };

    fetchData();
    return () => { cancelled = true };
  }, [ticker]); // Re-fetch when ticker changes

  return (
    <div style={{ backgroundColor: '#000', padding: '20px', borderRadius: '8px' }}>
      <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
        <input
          type="text"
          value={ticker}
          onChange={(e) => setTicker(e.target.value.toUpperCase())}
          style={{
            padding: '8px',
            borderRadius: '4px',
            backgroundColor: '#1F2937',
            color: '#FFFFFF',
            border: '1px solid #374151'
          }}
          placeholder="Enter ticker symbol"
        />
      </div>
      {error && (
        <div style={{ color: '#EF4444', marginBottom: '10px', textAlign: 'center' }}>
          {error}
        </div>
      )}
      <div style={{ height: '400px' }}>
        {!error && <Line options={options} data={chartData} />}
      </div>
    </div>
  );
}
