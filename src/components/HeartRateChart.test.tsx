import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { HeartRateChart } from './HeartRateChart';

// Mock Recharts because it uses ResizeObserver which isn't in JSDOM
vi.mock('recharts', () => {
    const OriginalModule = vi.importActual('recharts');
    return {
        ...OriginalModule,
        ResponsiveContainer: ({ children }: any) => <div className="recharts-responsive-container">{children}</div>,
        LineChart: ({ children }: any) => <div className="recharts-line-chart">{children}</div>,
        Line: () => <div className="recharts-line" />,
        XAxis: () => <div className="recharts-xaxis" />,
        YAxis: () => <div className="recharts-yaxis" />,
        Tooltip: () => <div className="recharts-tooltip" />,
    };
});

describe('HeartRateChart', () => {
    it('renders without crashing', () => {
        const { container } = render(<HeartRateChart />);
        expect(container.querySelector('.chart-card')).toBeInTheDocument();
        expect(container.querySelector('.recharts-responsive-container')).toBeInTheDocument();
    });

    it('displays the legend', () => {
        const { getByText } = render(<HeartRateChart />);
        expect(getByText('Heart Rate')).toBeInTheDocument();
        expect(getByText('Stress')).toBeInTheDocument();
    });
});
