import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useHeartRateStore } from '../store/useHeartRateStore';
import { motion } from 'framer-motion';

export function HeartRateChart() {
    const { history } = useHeartRateStore();

    return (
        <motion.div
            className="metric-card chart-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
        >
            <div className="metric-header">
                <h3>Live Activity</h3>
            </div>
            <div style={{ width: '100%', height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                        <XAxis
                            dataKey="timestamp"
                            hide={true}
                            domain={['dataMin', 'dataMax']}
                        />
                        <YAxis
                            hide={true}
                            domain={[40, 120]}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                            itemStyle={{ color: '#fff' }}
                            labelStyle={{ display: 'none' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="heartRate"
                            stroke="#f43f5e"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                        />
                        <Line
                            type="monotone"
                            dataKey="stressIndex"
                            stroke="#a855f7"
                            strokeWidth={2}
                            dot={false}
                            isAnimationActive={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="chart-legend">
                <span className="legend-item"><span className="dot hr"></span> Heart Rate</span>
                <span className="legend-item"><span className="dot stress"></span> Stress</span>
            </div>
        </motion.div>
    );
}
