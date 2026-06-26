"use client";

import React from "react";
import DeepTelemetry from "../analytics/DeepTelemetry";
import { LogFilter, SelectedColor } from "../types";

interface AnalyticsPageProps {
  selectedColor: SelectedColor;
  activities: any[];
  logFilter: LogFilter;
  setLogFilter: (filter: LogFilter) => void;
}

export default function AnalyticsPage({ selectedColor, activities, logFilter, setLogFilter }: AnalyticsPageProps) {
  return (
    <DeepTelemetry
      selectedColor={selectedColor}
      activities={activities}
      logFilter={logFilter}
      setLogFilter={setLogFilter}
    />
  );
}
