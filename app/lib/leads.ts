import { headers } from "next/headers";
import { after } from "next/server";

export type LeadSheet = "hernia" | "gallbladder" | "maternity" | "spine" | "knee-hip" | "home" | "urology" | "contact";

// Paste each Google Sheet's Apps Script Web app URL here
// (see google-sheets/README.md). Leave "" to just log the lead.
const SHEET_URLS: Record<LeadSheet, string> = {
  hernia: "https://script.google.com/macros/s/AKfycbxUC_xgwdhH_Qrca-2-T7RT2k8AKgG2khAxo8gP-2R8LnGpIT09vtW56neKyclL1htVvg/exec",
  gallbladder: "https://script.google.com/macros/s/AKfycbwj1D_A9fqHC-1W_veS2h14dlyQOHygjfhddP0pgT5mwqDaNW0DCoqor9NrkdOvhGfA/exec",
  maternity: "https://script.google.com/macros/s/AKfycbwdXzH7Jf0DDO2uo4LYgQsKjfz56gvB2hymKdr9vVQgZW5ahpbd25YPgWqs0g4XoP3z/exec",
  spine: "https://script.google.com/macros/s/AKfycbxMXuZiOHDabH4GxzYOKTx1t-rJmSMykibe03w97cL4xBXCnr8M2C6FoQZiM3o4JtZq/exec",
  "knee-hip": "https://script.google.com/macros/s/AKfycbyUkgKD4ko0ETaP6BjjGPYkiMIPAPlTaklIvRG5T8kIfS4w0BsFwZ_qD9hJpj9ZAVzA/exec",
  // TODO: home page appointment form — paste its sheet URL here.
  home: "",
  urology: "", // Add Google Sheets URL here when ready
  // TODO: /contact page form — paste its sheet URL here.
  contact: "",
};

const TELECRM_URL = "https://next-api.telecrm.in/enterprise/693aa4b36bf326aaee649c24/autoupdatelead";

// Forms that also go to TeleCRM (needs the TELECRM_TOKEN env var).
// speciality and path must exactly match options of TeleCRM's "Speciality" and
// "Landing Page" dropdowns: campaigns filter on them.
const TELECRM_PAGES: Partial<Record<LeadSheet, { path: string; speciality: string }>> = {
  spine: { path: "/spine", speciality: "Orthopaedics" },
  "knee-hip": { path: "/knee-and-hip", speciality: "Orthopaedics" },
  maternity: { path: "/maternity", speciality: "Obstetrics & Gynaecology" },
  gallbladder: { path: "/gallbladder-surgery", speciality: "General & Laparoscopic Surgery" },
  hernia: { path: "/hernia", speciality: "General & Laparoscopic Surgery" },
  urology: { path: "/urology", speciality: "Urology" },
};

// Keys become column headers in the sheet, in this order.
export type LeadFields = Record<string, string>;

// Saving to the sheet (and the email it sends) and to TeleCRM takes a couple
// of seconds, so it runs after the response: the visitor lands on the thank-you page
// straight away instead of waiting on them.
export function recordLead(sheet: LeadSheet, fields: LeadFields) {
  const row = {
    "Submitted At": new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    ...fields,
  };

  const url = SHEET_URLS[sheet];
  if (url) {
    after(() => saveWithRetry(`${sheet} sheet`, row, () => sendToSheet(url, row)));
  } else {
    console.warn(`[lead] no sheet URL set for "${sheet}", logging only`, row);
  }

  const page = TELECRM_PAGES[sheet];
  if (page) {
    after(() => saveWithRetry(`${sheet} TeleCRM`, row, () => sendToTeleCRM(page, fields)));
  }
}

async function saveWithRetry(target: string, row: LeadFields, save: () => Promise<void>) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await save();
      return;
    } catch (error) {
      // The full lead is in the log so it can be recovered by hand.
      console.error(`[lead] ${target} save failed (attempt ${attempt})`, error, row);
    }
  }
}

async function sendToTeleCRM(page: { path: string; speciality: string }, fields: LeadFields) {
  const token = process.env.TELECRM_TOKEN;
  if (!token) throw new Error("TELECRM_TOKEN is not set");

  // The form is submitted from the landing page, so its URL has the ad's UTMs.
  const query = (await headers()).get("referer")?.split("?")[1];
  const campaign = new URLSearchParams(query).get("utm_campaign") ?? "";
  const { Name, Phone, ...details } = fields;

  const res = await fetch(TELECRM_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: { name: Name, phone: `91${Phone}`, speciality: page.speciality, landing_page: page.path },
      actions: [
        {
          type: "SYSTEM_NOTE",
          text: Object.entries({ Page: page.path, ...details, Campaign: campaign })
            .map(([label, value]) => `${label}: ${value || "-"}`)
            .join(" | "),
        },
      ],
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  }
}

async function sendToSheet(url: string, row: LeadFields) {
  const res = await fetch(url, {
    method: "POST",
    body: JSON.stringify(row),
    cache: "no-store",
    // Apps Script runs doPost, then answers with a 302 to a result page.
    // The row is already saved by then, so skip following it.
    redirect: "manual",
  });

  if (res.status !== 302 && !res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
}
