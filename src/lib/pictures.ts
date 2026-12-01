import data from "@/data/pictures.json";

const pictures: Record<string, string | undefined> = data;

/** A studio picture without text, such as "tile-rice" or "feature-kitchen", if there is one. */
export const getPicture = (name: string) => pictures[name];
