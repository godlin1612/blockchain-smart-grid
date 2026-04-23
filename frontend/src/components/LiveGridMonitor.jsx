import React from 'react';
import { Activity, Zap, DollarSign, Cpu } from 'lucide-react';
import EnergyChart from './EnergyChart';

const LiveGridMonitor = ({ latestData, chartData, gridEnergy }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Live Power" value={latestData.power.toFixed(2)} unit="kW" icon={<Activity className="h-5 w-5" />} color="emerald" />
        <StatCard title="Voltage" value={latestData.voltage.toFixed(1)} unit="V" icon={<Zap className="h-5 w-5" />} color="yellow" />
        <StatCard title="Current" value={latestData.current.toFixed(2)} unit="A" icon={<DollarSign className="h-5 w-5" />} color="blue" />
        <StatCard title="Grid Inv" value={gridEnergy} unit="kWh" icon={<Cpu className="h-5 w-5" />} color="purple" />
      </div>

      <div className="glass p-4 md:p-6 rounded-xl border border-white/5 relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-400" /> consumption.实时监测
            </h3>
            <p className="text-[10px] text-gray-500 font-mono">EN-NODE-1279-ACTIVE</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-emerald-400">SYNCED</span>
          </div>
        </div>
        <div className="h-[250px] md:h-[300px]">
          <EnergyChart data={chartData} dataKey="power" color="#10b981" title="" unit="kW" />
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, unit, icon, color }) => (
  <div className="glass-dark p-4 rounded-xl border border-white/5 group hover:border-white/10 transition-all">
    <div className="flex items-center justify-between mb-2">
      <div className={`p-2 rounded-lg bg-${color}-500/10 text-${color}-400`}>
        {icon}
      </div>
      <span className="text-[10px] text-gray-500 font-mono">{unit}</span>
    </div>
    <div>
      <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">{title}</p>
      <h3 className="text-xl font-bold text-white group-hover:scale-105 transition-transform origin-left">{value}</h3>
    </div>
  </div>
);

export default LiveGridMonitor;
