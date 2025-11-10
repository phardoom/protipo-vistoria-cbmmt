import React from 'react';
import type { StatCardProps } from '../../types';
import { Card } from '../atoms';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { clsx } from 'clsx';

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  trendValue,
  className = '',
}) => {
  const trendIcon = {
    up: <TrendingUp className="h-4 w-4 text-success-600" />,
    down: <TrendingDown className="h-4 w-4 text-error-600" />,
    neutral: <Minus className="h-4 w-4 text-gray-400" />,
  };

  const trendColor = {
    up: 'text-success-600',
    down: 'text-error-600',
    neutral: 'text-gray-500',
  };

  return (
    <Card className={clsx('hover:shadow-gov-lg transition-shadow duration-200', className)}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && trendValue && (
            <div className={clsx('flex items-center mt-1 text-sm', trendColor[trend])}>
              {trendIcon[trend]}
              <span className="ml-1">{trendValue}</span>
            </div>
          )}
        </div>
        <div className="flex-shrink-0">
          <div className="h-12 w-12 bg-primary-100 rounded-lg flex items-center justify-center">
            <div className="h-6 w-6 text-primary-600">
              {icon}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
