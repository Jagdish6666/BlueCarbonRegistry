import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import * as Icons from 'lucide-react';
import { MetricCard as MetricCardType } from '@/types';

interface MetricCardProps {
  data: MetricCardType;
  className?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ data, className }) => {
  const IconComponent = Icons[data.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
  
  const getTrendColor = (trend?: string) => {
    switch (trend) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up':
        return <Icons.TrendingUp className="h-4 w-4" />;
      case 'down':
        return <Icons.TrendingDown className="h-4 w-4" />;
      default:
        return <Icons.Minus className="h-4 w-4" />;
    }
  };

  return (
    <Card className={cn("hover-lift transition-smooth", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {data.title}
        </CardTitle>
        {IconComponent && (
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <IconComponent className="h-5 w-5 text-primary" />
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground mb-1">
          {data.value}
        </div>
        {data.change && (
          <div className={cn("flex items-center text-sm", getTrendColor(data.trend))}>
            {getTrendIcon(data.trend)}
            <span className="ml-1">{data.change}</span>
            <span className="ml-1 text-muted-foreground">from last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
