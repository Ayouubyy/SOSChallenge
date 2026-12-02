import type { ItemId } from "./items";

// Unsplash illustrations shown large on the ticket when the gift is a single item.
// Files live in /public/items. Remove a line and that item falls back to the built-in vector drawing.
// "tile" keeps the illustration's own background as a rounded sticker.
export const ITEM_IMAGES: Partial<Record<ItemId, { src: string; tile?: boolean }>> = {
  bus: { src: "/items/bus.jpg" },
  book: { src: "/items/book.jpg" },
  backpack: { src: "/items/backpack.jpg" },
  pencil: { src: "/items/pencil.jpg", tile: true },
};

// Shown in the footer of every page and in README.md.
export const ITEM_CREDITS: { title: string; author: string; url: string }[] = [
  { title: "Bus et livres", author: "Lalu Aku", url: "https://unsplash.com/illustrations/1z0DAxZJuEw" },
  { title: "Crayon", author: "Yadhu", url: "https://unsplash.com/illustrations/TKzqpRhvgCY" },
  { title: "Cartable", author: "Public domain vectors", url: "https://unsplash.com/illustrations/bFgUPnq0gjA" },
];
