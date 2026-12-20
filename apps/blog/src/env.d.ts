/// <reference types="astro/client" />

import type { D1Database } from "./lib/store.ts";

declare namespace App {
  interface Locals {
    runtime?: {
      env?: {
        DB?: D1Database;
      };
    };
  }
}
/// <reference types="@keystatic/astro/types" />
