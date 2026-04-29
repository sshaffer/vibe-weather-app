import { z } from "zod";

export const WeatherPointSchema = z.object({
  properties: z.object({
    forecast: z.string().url(),
    forecastHourly: z.string().url(),
    forecastGridData: z.string().url(),
    relativeLocation: z.object({
      properties: z.object({
        city: z.string(),
        state: z.string(),
      }),
    }).optional(),
    gridId: z.string(),
    gridX: z.number(),
    gridY: z.number(),
    timeZone: z.string().optional(),
  }),
});

export type WeatherPoint = z.infer<typeof WeatherPointSchema>;

export const ForecastPeriodSchema = z.object({
  number: z.number(),
  name: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  isDaytime: z.boolean(),
  temperature: z.number(),
  temperatureUnit: z.string(),
  temperatureTrend: z.string().nullable().optional(),
  windSpeed: z.string(),
  windDirection: z.string(),
  icon: z.string().url(),
  shortForecast: z.string(),
  detailedForecast: z.string(),
});

export type ForecastPeriod = z.infer<typeof ForecastPeriodSchema>;

export const ForecastSchema = z.object({
  properties: z.object({
    updated: z.string().optional(),
    units: z.string().optional(),
    forecastGenerator: z.string().optional(),
    generatedAt: z.string().optional(),
    updateTime: z.string().optional(),
    validTimes: z.string().optional(),
    periods: z.array(ForecastPeriodSchema),
  }),
});

export type Forecast = z.infer<typeof ForecastSchema>;

export const LocationSchema = z.object({
  lat: z.number(),
  lon: z.number(),
  name: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});

export type Location = z.infer<typeof LocationSchema>;
