import { NextResponse } from "next/server";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function json<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function apiHandler<C>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof HttpError) {
        return json({ error: err.message }, err.status);
      }
      if (pgCode(err) === "23505") {
        return json({ error: "Zapis sa ovim podacima vec postoji" }, 409);
      }
      if (pgCode(err) === "23503") {
        return json({ error: "Zapis se koristi na drugom mestu i ne moze se obrisati" }, 409);
      }
      console.error(err);
      return json({ error: "Doslo je do greske na serveru" }, 500);
    }
  };
}

export async function readBody<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "Telo zahteva nije ispravan JSON");
  }
}

function pgCode(err: unknown): string | undefined {
  const e = err as { code?: string; cause?: { code?: string } };
  return e?.code ?? e?.cause?.code;
}

export type RouteCtx<P extends Record<string, string> = { id: string }> = {
  params: Promise<P>;
};
