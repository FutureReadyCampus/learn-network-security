declare module "virtual:network-village" {
  const atlas: {
    unit: number;
    title: string;
    lessons: string[];
    missions: import("./rules.mjs").Mission[];
  }[];
  export default atlas;
}
