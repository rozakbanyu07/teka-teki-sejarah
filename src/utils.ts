import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { BADGES } from "./data";
import { Badge, UserProfile, PuzzleLevel } from "./types";
import { DAILY_PUZZLES } from "./daily";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getEarnedBadges(user: UserProfile): Badge[] {
  return BADGES.filter((badge) => {
    if (badge.id === "daily") {
      return !!user.dailyChallengeCompletedDate;
    }
    return (user.score || 0) >= badge.threshold;
  });
}

export function getDailyChallenge(): PuzzleLevel {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  const index = dayOfYear % DAILY_PUZZLES.length;
  return DAILY_PUZZLES[index];
}

