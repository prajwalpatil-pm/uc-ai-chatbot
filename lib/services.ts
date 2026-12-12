import data from "./ucServices.json";
export type Svc = (typeof data.services)[number];
export const SERVICES: Svc[] = data.services;
export const svcUrl = (s: Svc) => s.url || "https://www.urbancompany.com";
