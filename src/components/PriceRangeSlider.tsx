'use client';

import { RangeSlider } from '@mantine/core';
import { formatCurrency } from '@/lib/utils/format';

interface PriceRangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
}

export default function PriceRangeSlider({ min, max, value, onChange }: PriceRangeSliderProps) {
  return (
    <div className="space-y-4">

      {/* Mantine RangeSlider */}
      <div className="px-2 pt-2">
        <RangeSlider
          min={min}
          max={max}
          value={value}
          onChange={onChange}
          step={1}
          minRange={1}
          color="blue"
          size="sm"
          styles={{
            track: {
              backgroundColor: '#e5e7eb',
            },
            bar: {
              background: 'linear-gradient(to right, #3b82f6, #2563eb)',
            },
            thumb: {
              backgroundColor: 'white',
              border: '3px solid #3b82f6',
              width: '16px',
              height: '16px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            },
          }}
          marks={[
            { value: min, label: formatCurrency(min, 0) },
            { value: max, label: formatCurrency(max, 0) },
          ]}
          label={(val) => formatCurrency(val, 0)}
        />
      </div>

      {/* Min/Max Values Display */}
      <div className="flex justify-between items-center px-2 pt-2">
        <div className="flex flex-col items-start">
          <span className="text-xs font-medium text-gray-500 mb-0.5">Min</span>
          <span className="text-sm font-semibold text-gray-900">{formatCurrency(value[0], 0)}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xs font-medium text-gray-500 mb-0.5">Max</span>
          <span className="text-sm font-semibold text-gray-900">{formatCurrency(value[1], 0)}</span>
        </div>
      </div>
    </div>
  );
}

