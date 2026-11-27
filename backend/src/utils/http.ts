import type { Response } from "express";

export function fail(res: Response, status: number, message: string) {
  res.status(status).json({ error: message });
}

export function parseId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
