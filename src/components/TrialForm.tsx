"use client";

import { useState } from "react";
import { site } from "@/src/data/site";

const field = "mt-2 w-full border border-line bg-white px-4 py-3 text-base outline-none focus:border-accent";
const label = "block text-[12px] font-medium tracking-wider";

export function TrialForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");


  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          tel: f.get("tel"),
          age: f.get("age"),
          gender: f.get("gender"),
          note: f.get("note"),
          website: f.get("website"),
          agree: f.get("agree") === "on",
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (res.ok && data?.ok) return setStatus("done");
      setError(data?.message ?? "送信できませんでした。公式LINEかお電話でご予約ください。");
    } catch {
      setError("送信できませんでした。通信環境をご確認ください。");
    }
    setStatus("idle");
  }

  if (status === "done")
    return (
      <div className="border border-line p-6 text-sm leading-loose" role="status">
        <p className="font-medium">体験予約のお申し込みを受け付けました。</p>
        <p className="mt-2">まだ仮予約です。担当よりお電話で日時を確定します。お急ぎの場合は {site.tel} へお電話ください。</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-6">
      <label className={label}>
        お名前（必須）
        <input required name="name" maxLength={40} autoComplete="name" className={field} />
      </label>
      <label className={label}>
        電話番号（必須）
        <input required name="tel" type="tel" maxLength={20} autoComplete="tel" className={field} />
      </label>
      <label className={label}>
        年齢（必須）
        <input required name="age" type="number" inputMode="numeric" min={1} max={120} className={field} />
      </label>
      <label className={label}>
        性別（必須）
        <select required name="gender" defaultValue="" className={field}>
          <option value="" disabled>
            選んでください
          </option>
          <option>男性</option>
          <option>女性</option>
          <option>回答しない</option>
        </select>
      </label>
      <label className={label}>
        備考（ご希望の日時・お悩み・ご要望など）
        <textarea
          name="note"
          rows={6}
          maxLength={500}
          className={field}
          placeholder={"例）\n希望日時：土曜の午前中、または平日の19時以降\nお悩み：運動不足、肩こり\nご希望：初心者なのでゆっくり教えてほしい"}
        />
      </label>
      {/* 自動投稿よけ。画面には出さない */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" />
      <label className="flex items-start gap-3 text-[12px] leading-relaxed">
        <input required name="agree" type="checkbox" className="mt-1 h-4 w-4 shrink-0" />
        <span>入力した内容は、体験予約の受付とご連絡にのみ使用します。この取り扱いに同意します。</span>
      </label>
      {error && (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full bg-accent px-9 py-4 text-xs font-medium tracking-[0.15em] text-white disabled:opacity-50"
      >
        {status === "sending" ? "送信中…" : "この内容で予約する"}
      </button>
    </form>
  );
}
