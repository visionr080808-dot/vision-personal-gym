// POST /api/trial — 体験予約の受付。入力を検査して、Google Apps Script（台帳記録＋メール通知）へ渡す。
// TRIAL_WEBHOOK_URL / TRIAL_WEBHOOK_SECRET が未設定のあいだは受け付けない（届かない予約を作らない）。

type Env = { TRIAL_WEBHOOK_URL?: string; TRIAL_WEBHOOK_SECRET?: string };

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "";

const FALLBACK = "お手数ですが、公式LINEかお電話でご予約ください。";

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json(403, { message: "送信できませんでした。" });
  if (Number(request.headers.get("Content-Length") ?? 0) > 4096) return json(413, { message: "入力が長すぎます。" });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json(400, { message: "入力内容を確認してください。" });
  }
  if (!body || typeof body !== "object") return json(400, { message: "入力内容を確認してください。" });
  // 人には見えない欄に入力があれば自動投稿とみなし、何もせず成功を返す
  if (clean(body.website, 100)) return json(200, { ok: true });

  const booking = {
    name: clean(body.name, 40),
    tel: clean(body.tel, 20),
    age: clean(body.age, 3),
    gender: clean(body.gender, 10),
    // 備考は改行を残す
    note: typeof body.note === "string" ? body.note.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, 500) : "",
  };
  const digits = booking.tel.replace(/[^0-9]/g, "");
  if (!booking.name) return json(400, { message: "お名前を入力してください。" });
  if (!/^[0-9+\-() ]+$/.test(booking.tel) || digits.length < 10 || digits.length > 13)
    return json(400, { message: "電話番号を確認してください。" });
  if (!/^[0-9]{1,3}$/.test(booking.age) || Number(booking.age) < 1 || Number(booking.age) > 120)
    return json(400, { message: "年齢を確認してください。" });
  if (!["男性", "女性", "回答しない"].includes(booking.gender))
    return json(400, { message: "性別を選んでください。" });
  if (body.agree !== true) return json(400, { message: "個人情報の取り扱いへの同意が必要です。" });

  if (!env.TRIAL_WEBHOOK_URL || !env.TRIAL_WEBHOOK_SECRET)
    return json(503, { message: `Web予約は準備中です。${FALLBACK}` });

  try {
    const res = await fetch(env.TRIAL_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: env.TRIAL_WEBHOOK_SECRET, ...booking }),
    });
    const result = (await res.json()) as { ok?: boolean };
    if (result.ok) return json(200, { ok: true });
  } catch {
    /* 下の共通エラーへ */
  }
  return json(502, { message: `送信できませんでした。${FALLBACK}` });
}
