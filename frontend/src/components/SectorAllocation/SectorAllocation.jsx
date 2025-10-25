import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import './SectorAllocation.css';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, Title);

// --- Sample Data Sets to Cycle Through ---
const sampleDataSets = [
    {
        labels: ['IT & Tech', 'Banking & Finance', 'Energy', 'FMCG (ITC)', 'Startups (Zomato)'],
        dataPoints: [33.2, 36.7, 20.1, 7.1, 2.9],
    },
    {
        labels: ['Healthcare', 'Automotive', 'Real Estate', 'Telecom', 'Metals'],
        dataPoints: [25, 20, 15, 22, 18],
    },
    {
        labels: ['Renewable Energy', 'FinTech', 'AI & ML', 'E-commerce'],
        dataPoints: [40, 30, 20, 10],
    },
];

// --- Static Chart Options (Styling) ---
const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        title: {
            display: true,
            text: 'Sector Allocation',
            color: '#F4F4F5',
            font: {
                size: 26,
                weight: 'bold',
                family: "'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', sans-serif",
            },
            padding: { bottom: 30 },
        },
        legend: { /* ... (legend options remain the same) ... */ },
        tooltip: { /* ... (tooltip options remain the same) ... */ },
    },
    animation: {
        animateScale: true,
        animateRotate: true,
    },
};

// --- Helper function to generate colors ---
const generateDynamicColors = (numColors) => {
    const colors = ['#22C55E', '#16A34A', '#15803D', '#4ADE80', '#86EFAC', '#14532D', '#166534'];
    return Array.from({ length: numColors }, (_, i) => colors[i % colors.length]);
};


export default  function SectorAllocationChart() {
    // State to hold the chart data
    const [chartData, setChartData] = useState({ datasets: [] });
    const [loading, setLoading] = useState(true);
    
    // ✨ CHANGE 1: Function to format data for the chart
    const formatDataForChart = (dataSet) => {
        return {
            labels: dataSet.labels,
            datasets: [
                {
                    label: '% Allocation',
                    data: dataSet.dataPoints,
                    backgroundColor: generateDynamicColors(dataSet.dataPoints.length),
                    borderColor: '#18181B',
                    borderWidth: 4,
                    hoverOffset: 25,
                    cutout: '60%',
                },
            ],
        };
    };
    
    // ✨ CHANGE 2: Simulate initial data fetch on component load
    useEffect(() => {
        setLoading(true);
        // --- API LOGIC (COMMENTED OUT) ---
        /*
        const fetchData = async () => {
          try {
            const response = await fetch('https://api.example.com/portfolio-allocation');
            const apiData = await response.json();
            // ... processing logic ...
            // setChartData(formattedData);
          } catch (e) {
            console.error(e);
          } finally {
            setLoading(false);
          }
        };
        fetchData();
        */

        // --- SIMULATED DATA FETCH ---
        setTimeout(() => {
            setChartData(formatDataForChart(sampleDataSets[0]));
            setLoading(false);
        }, 1500); // Simulate a 1.5-second network delay

    }, []); // Empty array ensures this runs only once on mount

    // ✨ CHANGE 3: Function to handle updating the chart with new data
    const handleUpdateData = () => {
        // Find the current dataset index
        const currentDataLabel = chartData.labels[0];
        const currentIndex = sampleDataSets.findIndex(d => d.labels[0] === currentDataLabel);
        
        // Get the next dataset, looping back to the start if necessary
        const nextIndex = (currentIndex + 1) % sampleDataSets.length;
        
        setChartData(formatDataForChart(sampleDataSets[nextIndex]));
    };


    if (loading) {
        return <div className="loading-message">Simulating data load...</div>;
    }

    return (
        <div className="sector-allocation-container">
            <div className="chart-wrapper">
                <Pie data={chartData} options={options} />
            </div>
            {/* ✨ CHANGE 4: Add a button to trigger the data update */}
            <button onClick={handleUpdateData} className="update-chart-btn">
                Change Dataset
            </button>
        </div>
    );
}