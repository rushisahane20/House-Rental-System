import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import './AdminCharts.css';

const PIE_COLORS = ['#0f213d', '#0d9488', '#3b82f6', '#f59e0b', '#6366f1'];

export function MonthlyTrendsChart({ data = [] }) {
  return (
    <div className="dash-card chart-card">
      <div className="chart-card__head">
        <h3>Bookings &amp; Confirmed Revenue (Last 6 Months)</h3>
        <span>Live MongoDB aggregation</span>
      </div>
      <div className="chart-card__body">
        <ResponsiveContainer width="100%" height={270}>
          <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="rentifyTeal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Area
              type="monotone"
              dataKey="bookings"
              name="Bookings"
              stroke="#0d9488"
              strokeWidth={2.5}
              fill="url(#rentifyTeal)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PropertyTypePieChart({ data = [] }) {
  return (
    <div className="dash-card chart-card">
      <div className="chart-card__head">
        <h3>Properties by Category</h3>
        <span>Distribution</span>
      </div>
      <div className="chart-card__body">
        {data.length === 0 ? (
          <p className="chart-card__empty">No property data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={92}
                paddingAngle={3}
              >
                {data.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

export function SimpleBarChart({ title, subtitle, data = [], barColor = '#0f213d' }) {
  return (
    <div className="dash-card chart-card">
      <div className="chart-card__head">
        <h3>{title}</h3>
        <span>{subtitle}</span>
      </div>
      <div className="chart-card__body">
        {data.length === 0 ? (
          <p className="chart-card__empty">No data available yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" name="Count" fill={barColor} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
