'use client'

import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts"

interface DashboardChartsProps {
  data: Array<{ name: string; score: number }>
}

export function DashboardCharts({ data }: DashboardChartsProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <defs>
            <linearGradient id="score-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#64748b", fontSize: 10 }}
            dy={16}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#64748b", fontSize: 10 }}
            domain={[0, 100]}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "#13131a", 
              borderRadius: "12px", 
              border: "1px solid #1e1e2e", 
              boxShadow: "0 10px 25px -5px rgba(0,0,0,0.5)" 
            }}
            itemStyle={{ color: "#6366f1", fontWeight: "bold" }}
          />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="#6366f1" 
            strokeWidth={4} 
            dot={{ fill: "#6366f1", strokeWidth: 2, r: 5 }} 
            activeDot={{ r: 8, stroke: "#6366f1", strokeOpacity: 0.2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
