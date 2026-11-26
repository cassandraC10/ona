export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://ona-bot.netlify.app").replace(/\/$/, "");
export const SITE_NAME = "Ọ̀nà";

export const scholarshipPath = (id: string) => `/scholarships/${id}`;
export const scholarshipUrl = (id: string) => `${SITE_URL}${scholarshipPath(id)}`;
