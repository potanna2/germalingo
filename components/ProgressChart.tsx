
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ProgressData } from '../types';

interface ProgressChartProps {
    data: ProgressData['consistency'];
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ data }) => {
    return (
        <div className="w-full h-64">
            <ResponsiveContainer>
                <BarChart data={data} margin={{ top: 20, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#A8D8C9" />
                    <XAxis dataKey="day" tick={{ fill: '#001f3f' }} axisLine={{ stroke: '#A8D8C9' }} tickLine={false} />
                    <YAxis tick={{ fill: '#001f3f' }} axisLine={{ stroke: '#A8D8C9' }} tickLine={false} />
                    <Tooltip
                        cursor={{ fill: 'rgba(168, 216, 201, 0.3)' }}
                        contentStyle={{
                            background: 'white',
                            border: '1px solid #A8D8C9',
                            borderRadius: '0.5rem',
                        }}
                        labelStyle={{ color: '#001f3f', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="words" name="Słówka" fill="#58A399" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
