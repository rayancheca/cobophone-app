#!/usr/bin/env node
/**
 * Capture live README screenshots from the running web dev server (DEV mode →
 * mock data seeded, dev role switch available). RN apps can't be Playwright-
 * driven natively, so we drive the react-native-web build.
 *
 *   npx expo start --web --port 8082       # terminal 1
 *   node scripts/capture-screenshots.mjs   # terminal 2
 *
 * Writes PNGs to docs/screenshots/. Dark theme + Spanish (the shop's locale).
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.WEB_URL ?? 'http://localhost:8082';
const OUT = 'docs/screenshots';
mkdirSync(OUT, { recursive: true });

const VIEWPORT = { width: 402, height: 874 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function context(browser, { role, colorScheme = 'dark' } = {}) {
  const ctx = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 2, colorScheme, locale: 'es-ES' });
  if (role) await ctx.addInitScript((r) => localStorage.setItem('cobophone.devRole', r), role);
  const page = await ctx.newPage();
  page.setDefaultTimeout(45_000);
  page.setDefaultNavigationTimeout(180_000);
  return { ctx, page };
}

async function load(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.getByText('CoboPhone', { exact: false }).first().waitFor({ timeout: 180_000 }).catch(() => {});
  await sleep(2000);
}

async function shot(page, name) {
  await sleep(1500); // entrance animations + fonts settle
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('  ✓', name);
}

async function tab(page, name) {
  await page.getByRole('tab', { name, exact: false }).first().click({ timeout: 15_000 });
  await sleep(900);
}

let ok = 0;
const step = async (fn) => {
  try {
    await fn();
    ok += 1;
  } catch (e) {
    console.log('  ✗ skipped:', e.message.split('\n')[0]);
  }
};

const browser = await chromium.launch();

// 1. Welcome (unauthenticated)
{
  const { ctx, page } = await context(browser);
  await step(async () => {
    await load(page);
    await shot(page, '01-welcome');
  });
  await ctx.close();
}

// 2-7. Customer (tab clicks only from tab screens; goBack after pushed screens)
{
  const { ctx, page } = await context(browser, { role: 'customer' });
  await step(async () => {
    await load(page);
    await shot(page, '02-customer-home');
  });
  await step(async () => {
    await tab(page, 'Mis reparaciones');
    await shot(page, '03-my-repairs');
  });
  await step(async () => {
    await page.getByText(/CB-/).first().click({ timeout: 15_000 });
    await shot(page, '04-repair-tracker');
    await page.goBack();
    await sleep(1000);
  });
  await step(async () => {
    await tab(page, 'Servicios');
    await shot(page, '05-services');
  });
  await step(async () => {
    await page.getByLabel('Móvil', { exact: true }).first().click({ timeout: 12_000 });
    await sleep(800);
    await page.getByLabel('Apple iPhone', { exact: false }).first().click({ timeout: 12_000 });
    await sleep(800);
    await page.getByLabel('Cambio de pantalla', { exact: false }).first().click({ timeout: 12_000 });
    await shot(page, '06-service-detail');
  });
  await step(async () => {
    await page.getByLabel('Solicitar cita', { exact: false }).first().click({ timeout: 12_000 });
    await shot(page, '07-booking');
  });
  await ctx.close();
}

// 8. Light theme home
{
  const { ctx, page } = await context(browser, { role: 'customer', colorScheme: 'light' });
  await step(async () => {
    await load(page);
    await shot(page, '08-home-light');
  });
  await ctx.close();
}

// 9-12. Admin
{
  const { ctx, page } = await context(browser, { role: 'admin' });
  await step(async () => {
    await load(page);
    await shot(page, '09-admin-dashboard');
  });
  await step(async () => {
    await tab(page, 'Citas');
    await shot(page, '12-admin-bookings');
  });
  await step(async () => {
    await tab(page, 'Reparaciones');
    await shot(page, '10-admin-queue');
  });
  await step(async () => {
    await page.getByText(/CB-/).first().click({ timeout: 15_000 });
    await shot(page, '11-admin-repair-controls');
  });
  await ctx.close();
}

await browser.close();
console.log(`\nDone. ${ok} screenshots captured in ${OUT}/`);
