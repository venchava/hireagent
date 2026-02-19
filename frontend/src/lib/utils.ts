import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scoreColor(score: number): string {
  if (score >= 8) return "text-green-400";
  if (score >= 6) return "text-yellow-400";
  if (score >= 4) return "text-orange-400";
  return "text-red-400";
}

export function scoreBg(score: number): string {
  if (score >= 8) return "bg-green-500";
  if (score >= 6) return "bg-yellow-500";
  if (score >= 4) return "bg-orange-500";
  return "bg-red-500";
}

export function verdictLabel(v: number): string {
  return v === 0 ? "PASS" : "FAIL";
}

export function verdictColor(v: number): string {
  return v === 0 ? "text-green-400" : "text-red-400";
}

export function statusLabel(s: number): string {
  return ["Pending", "Running", "Completed", "Failed"][s] ?? "Unknown";
}

export function difficultyLabel(d: number): string {
  return ["Easy", "Medium", "Hard"][d] ?? "?";
}
