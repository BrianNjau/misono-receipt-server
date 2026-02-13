import path from "node:path";

export const PRICE = "0,0";

export const PRINT_TIME = 1000;

/** @type {('SUNMI' | 'UHUO')[]} */
export const OTHER_BRAND = ["SUNMI", "UHUO"];

/** @type {('USB' | 'SUNMI' | 'UHUO')[]} */
export const NO_NET_BRAND = ["USB", "SUNMI", "UHUO"];

export const SESSION_PATH = path.join(process.cwd(), "./session.log");

// List all your Macro printers that need ASCII mode
export const ASCII_MODE_PRINTERS = [
  { vid: "0x0418", pid: "0x5011" },
  { vid: "0x0416", pid: "0x5012" },
  { vid: "0x0416", pid: "0x5013" },
  { vid: "0x0416", pid: "0x5014" },
];
