import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend, PointElement, LineElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { getDashboard, getAdminInsights } from '../services/api.js';


ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  Title, Tooltip, Legend, PointElement, LineElement
);

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#8892b0', font: { family: 'Space Grotesk', size: 12 } } } },
  scales: {
    x: { ticks: { color: '#8892b0' }, grid: { color: 'rgba(0,212,255,0.06)' } },
    y: { ticks: { color: '#8892b0' }, grid: { color: 'rgba(0,212,255,0.06)' } },
  },
};

const DOUGHNUT_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right',
      labels: { color: '#8892b0', font: { family: 'Space Grotesk', size: 12 }, padding: 14 }
    }
  },
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [insights, setInsights] = useState('');
const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loader-wrap">
      <div className="spinner" />
      <span>Loading command center…</span>
    </div>
  );

  if (error) return (
    <div className="empty-state">
      <div className="empty-icon">⚠</div>
      <p>Failed to load dashboard: {error}</p>
    </div>
  );

  // ── Derive chart data from API response ──
  // Expected shape (adapt keys to match your actual API response):
  const stats = [
    { label: 'Total Employees',   value: data.total_employees   ?? data.employees_count   ?? '—', accent: 'var(--cyan)' },
    { label: 'Pending Leaves',    value: data.pending_leaves    ?? data.pending_requests  ?? '—', accent: 'var(--amber)' },
    { label: 'Approved This Month', value: data.approved_leaves ?? data.approved_requests ?? '—', accent: 'var(--green)' },
    { label: 'Departments',       value: data.departments_count ?? data.departments        ?? '—', accent: 'var(--purple)' },
  ];

  // Leave status doughnut
  const leaveStatusData = {
    labels: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
    datasets: [{
      data: [
        data.pending_leaves   ?? data.pending_requests   ?? 0,
        data.approved_leaves  ?? data.approved_requests  ?? 0,
        data.rejected_leaves  ?? data.rejected_requests  ?? 0,
        data.cancelled_leaves ?? data.cancelled_requests ?? 0,
      ],
      backgroundColor: ['rgba(255,165,0,0.75)', 'rgba(0,229,160,0.75)', 'rgba(255,69,96,0.75)', 'rgba(168,85,247,0.75)'],
      borderColor:     ['#ffa500', '#00e5a0', '#ff4560', '#a855f7'],
      borderWidth: 1,
    }]
  };

  // Department bar chart — handle various possible API shapes
  const deptLabels  = data.department_distribution
    ? Object.keys(data.department_distribution)
    : (data.departments_breakdown ? Object.keys(data.departments_breakdown) : []);
  const deptValues  = data.department_distribution
    ? Object.values(data.department_distribution)
    : (data.departments_breakdown ? Object.values(data.departments_breakdown) : []);

  const deptChartData = {
    labels: deptLabels.length ? deptLabels : ['N/A'],
    datasets: [{
      label: 'Employees',
      data: deptValues.length ? deptValues : [0],
      backgroundColor: 'rgba(0,212,255,0.2)',
      borderColor: '#00d4ff',
      borderWidth: 2,
      borderRadius: 6,
    }]
  };

  // Monthly leave trend line chart
  const monthlyLabels = data.monthly_leave_trend
    ? Object.keys(data.monthly_leave_trend)
    : (data.monthly_trends ? Object.keys(data.monthly_trends) : []);
  const monthlyValues = data.monthly_leave_trend
    ? Object.values(data.monthly_leave_trend)
    : (data.monthly_trends ? Object.values(data.monthly_trends) : []);

  const trendData = {
    labels: monthlyLabels.length ? monthlyLabels : ['—'],
    datasets: [{
      label: 'Leave Requests',
      data: monthlyValues.length ? monthlyValues : [0],
      borderColor: '#00d4ff',
      backgroundColor: 'rgba(0,212,255,0.08)',
      borderWidth: 2,
      pointBackgroundColor: '#00d4ff',
      tension: 0.4,
      fill: true,
    }]
  };
const handleGenerateInsights = async () => {
  setAiLoading(true);

  try {
    const res = await getAdminInsights();
    setInsights(res.insights);
  } catch (err) {
    setInsights(`Error: ${err.message}`);
  } finally {
    setAiLoading(false);
  }
};
  return (
    <div>
      {/* Stat tiles */}
      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="stat-tile" style={{ '--accent': s.accent }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
  <div className="card-header">
    <div>
      <div className="card-title">🤖 AI Insights</div>
      <div className="card-subtitle">
        AI-generated overview of leave activity
      </div>
    </div>

    <button
      className="btn btn-primary"
      onClick={handleGenerateInsights}
      disabled={aiLoading}
    >
      {aiLoading ? 'Generating...' : 'Generate Insights'}
    </button>
  </div>

  {insights && (
    <div
      style={{
        marginTop: 16,
        whiteSpace: 'pre-wrap',
        color: 'var(--text-secondary)',
        lineHeight: 1.7
      }}
    >
      {insights}
    </div>
  )}
</div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Leave Status Doughnut */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Leave Status Breakdown</div>
              <div className="card-subtitle">All-time distribution</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <Doughnut data={leaveStatusData} options={DOUGHNUT_DEFAULTS} />
          </div>
        </div>

        {/* Dept bar */}
        {deptLabels.length > 0 && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Employees by Department</div>
                <div className="card-subtitle">Headcount per team</div>
              </div>
            </div>
            <div style={{ height: 240 }}>
              <Bar data={deptChartData} options={{ ...CHART_DEFAULTS, plugins: { ...CHART_DEFAULTS.plugins, legend: { display: false } } }} />
            </div>
          </div>
        )}
      </div>

      {/* Monthly trend */}
      {monthlyLabels.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Monthly Leave Trend</div>
              <div className="card-subtitle">Requests submitted over time</div>
            </div>
          </div>
          <div style={{ height: 220 }}>
            <Line data={trendData} options={CHART_DEFAULTS} />
          </div>
        </div>
      )}

      {/* Raw data fallback — shows whatever the API returns */}
      {!deptLabels.length && !monthlyLabels.length && (
        <div className="card" style={{ marginTop: 0 }}>
          <div className="card-header">
            <div className="card-title">Raw Dashboard Data</div>
          </div>
          <pre style={{ fontSize: 12, color: 'var(--text-secondary)', overflowX: 'auto', fontFamily: 'var(--font-mono)' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
