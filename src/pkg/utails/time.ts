type timeUnit = "sec" | "min" | "h" | "day";
export function timeToMS(time: number, unit: string) {
  switch (unit) {
    case "sec":
      return time * 1000;
    case "min":
      return time * 60 * 1000;
    case "h":
      return time * 60 * 60 * 1000;
    case "day":
      return time * 24 * 60 * 60 * 1000;
    default:
      throw new Error("Invalid unit");
  }
}
