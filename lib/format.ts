const TZ = "Asia/Jakarta";
export const WEEKDAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export const rupiah = (n: number) => (n === 0 ? "Gratis" : "Rp" + n.toLocaleString("id-ID"));

export const jam = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(d)) + " WIB";

export const tanggal = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(d));

export const tanggalPendek = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(new Date(d));

/** Tanggal WIB dalam bentuk YYYY-MM-DD. */
export const isoDate = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);

export const initials = (name: string) =>
  name.replace(/,.*$/, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("");
