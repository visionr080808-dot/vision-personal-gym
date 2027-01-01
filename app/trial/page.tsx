import type { Metadata } from "next";
import { Header } from "@/src/components/Header";
import { MobileCTA } from "@/src/components/MobileCTA";
import { SectionHead } from "@/src/components/SectionHead";
import { TrialForm } from "@/src/components/TrialForm";
import { site } from "@/src/data/site";

export const metadata: Metadata = {
  title: `体験予約 | ${site.fullName}`,
  description: "体験トレーニングのWeb予約。かんたんな入力で申し込めます。",
};

export default function TrialPage() {
  return (
    <>
      <Header />
      <main className="pb-24 md:pb-0">
        <section className="mx-auto max-w-xl px-6 pb-28 pt-32 sm:pt-40">
          <SectionHead en="Trial" ja="体験予約" center />
          <p className="mb-10 mt-8 text-center text-[13px] leading-loose text-text/70">
            カウンセリング（30分）は無料、体験トレーニング（30分）は2,000円です。
            <br />
            ご希望の日時は備考欄にご記入ください。お電話で日時を確定します。
          </p>
          <TrialForm />
        </section>
      </main>
      <MobileCTA />
    </>
  );
}
