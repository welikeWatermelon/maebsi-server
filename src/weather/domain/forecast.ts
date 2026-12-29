export type Sky = 'CLEAR' | 'CLOUDY' | 'OVERCAST';
export type Precipitation = 'NONE' | 'RAIN' | 'SLEET' | 'SNOW';

export interface HourlyForecast {
  /** 한국 시간 정시. 예: 2027-01-15T07:00:00+09:00 */
  at: string;
  temperature: number;
  sky: Sky;
  precipitation: Precipitation;
  precipitationProbability: number;
}

export interface ForecastSnapshot {
  issuedAt: Date;
  hourly: HourlyForecast[];
}

export interface Observation {
  observedAt: Date;
  temperature: number;
}
