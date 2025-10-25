import React, { useEffect, useState } from 'react'
import axios from 'axios'
import './WelcomeInvestor.css'
import evaluation_icon from '../../assets/evaluation-icon.png'
import totalvalue_icon from '../../assets/totalvalue-icon.png'
import gain_icon from '../../assets/gain-icon.png'
import overallgraph_icon from '../../assets/overallgraph-icon.png'

// ✅ Set axios to always send cookies (important for JWT auth)
axios.defaults.withCredentials = true;

// ✅ Use your correct backend API URL
// If frontend runs on http://localhost:5173 and backend on http://localhost:5000:
const API_URL = 'http://localhost:8000/api/v1/dashboard/Valuation';

const PortfolioCard = ({ icon, title, value, details, valueColor }) => {
  return (
    <div className="portfolio-card">
      <img src={icon} alt="" className="card-icon" />
      <p className="card-title">{title}</p>
      <p className={`card-value ${valueColor}`}>{value}</p>
      {details && <p className={`card-details ${valueColor}`}>{details}</p>}
    </div>
  );
};

const TrendingStocks = () => {
  const stocksData = [
    { name: 'ADANIPOWER', nse: 'NSE', price: '146.25', change: '-2.75 (-1.85%)', isUp: false },
    { name: 'IDEA', nse: 'NSE', price: '8.02', change: '-0.66 (-7.60%)', isUp: false },
    { name: 'RELIANCE', nse: 'NSE', price: '1377.60', change: '3.20 (0.18%)', isUp: true },
    { name: 'TATAMOTORS', nse: 'NSE', price: '672.90', change: '8.00 (1.25%)', isUp: true },
    { name: 'URBANCO', nse: 'NSE', price: '171.63', change: '1.20 (0.70%)', isUp: true },
    { name: 'TCS', nse: 'NSE', price: '2899.10', change: '-58.30 (-1.97%)', isUp: false },
    { name: 'TATAGOLD', nse: 'NSE', price: '11.08', change: '0.01 (0.09%)', isUp: true },
  ];

  return (
    <div className="trending-stocks-container">
      <h3 className="trending-title">Trending Stocks</h3>
      <div className="stocks-list">
        {stocksData.map((stock, index) => (
          <div key={index} className="trending-stock-item">
            <div className="stock-info">
              <p className="stock-name">{stock.name}</p>
              <p className="stock-nse">{stock.nse}</p>
            </div>
            <div className="stock-details">
              <p className={`stock-price ${stock.isUp ? 'text-positive' : 'text-negative'}`}>
                {stock.price} {stock.isUp ? '↑' : '↓'}
              </p>
              <p className={`stock-change ${stock.isUp ? 'text-positive' : 'text-negative'}`}>{stock.change}</p>
            </div>
          </div>
        ))}
      </div>
      <a href="#" className="see-more-link">See More →</a>
    </div>
  );
};

const WelcomeInvestor = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function fetchValuation() {
      setLoading(true)
      setError(null)

      try {
        // ✅ Cookies (JWT) will be sent automatically because of axios.defaults.withCredentials
        const res = await axios.get(API_URL)
        console.log('API Response:', res.data)

        if (!cancelled) setData(res.data)
      } catch (err) {
        const backendMsg = err.response?.data?.message
        console.log('Valuation fetch error:', backendMsg || err.message)

        if (backendMsg === 'No stock summary found for the user.') {
          if (!cancelled) {
            setData({
              totalValuation: 0,
              todayProfitLoss: 0,
              todayProfitLosspercentage: 0,
              overallProfitLoss: 0,
              overallProfitLosspercentage: 0,
            })
            setError(null)
          }
        } else {
          let errorMsg = 'Failed to load data.'
          if (err.response?.status === 401) {
            errorMsg = 'Session expired. Please login again.'
          } else if (backendMsg) {
            errorMsg = backendMsg
          } else {
            errorMsg = err.message
          }

          if (!cancelled) setError(errorMsg)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchValuation()
    return () => { cancelled = true }
  }, [])

  // ✅ Formatting helpers
  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return '₹0.00'
    return `₹${parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
  }

  const formatPercentage = (percent) => {
    if (!percent || isNaN(percent)) return '0.00%'
    return `${parseFloat(percent).toFixed(2)}%`
  }

  // ✅ Card data mapping
  const cardData = [
    {
      icon: totalvalue_icon,
      title: 'Total Portfolio Value',
      value: loading ? '₹---' : formatCurrency(data?.totalValuation),
    },
    {
      icon: gain_icon,
      title: "Today's Gain/Loss",
      value: loading ? '---' : formatCurrency(data?.todayProfitLoss),
      details: loading ? '---' : `(${formatPercentage(data?.todayProfitLosspercentage)})`,
      valueColor: loading ? '' : (parseFloat(data?.todayProfitLoss) < 0 ? 'text-negative' : 'text-positive'),
    },
    {
      icon: overallgraph_icon,
      title: 'Overall Gain/Loss',
      value: loading ? '---' : formatCurrency(data?.overallProfitLoss),
      details: loading ? '---' : `(${formatPercentage(data?.overallProfitLosspercentage)})`,
      valueColor: loading ? '' : (parseFloat(data?.overallProfitLoss) < 0 ? 'text-negative' : 'text-positive'),
    },
    {
      icon: evaluation_icon,
      title: 'Portfolio Risk',
      value: loading
        ? '---'
        : parseFloat(data?.overallProfitLosspercentage) < -10
        ? 'High'
        : parseFloat(data?.overallProfitLosspercentage) < -5
        ? 'Moderate'
        : 'Low',
      valueColor: 'text-neutral',
    },
  ];

  return (
    <div className="page-container">
      <div className="dashboard-wrapper">
        <div className="main-content">
          <div className="welcome-header">
            <h1>Welcome back, <strong>Investor!</strong></h1>
            <p>Here's your portfolio overview for today.</p>
          </div>

          {loading && <p>Loading portfolio valuation…</p>}
          {error && <p className="error">Error loading valuation: {error}</p>}

          <div className="portfolio-grid">
            {cardData.map((card, index) => (
              <PortfolioCard key={index} {...card} />
            ))}
          </div>
        </div>
        <aside className="sidebar">
          <TrendingStocks />
        </aside>
      </div>
    </div>
  )
}

export default WelcomeInvestor
