# 体験予約（/trial）公開までの手順

1. 入力項目は お名前・電話番号・年齢・性別・備考（希望日時や悩みは備考に書いてもらう）。時間枠はない
2. info@pt-vision.com で、clasp を使って台帳シートと紐づくスクリプトを作る（作業フォルダは `~/.vision-profile/clasp/project`。`Code.gs` は `scripts/trial-gas.gs`、`Config.gs` は合言葉と通知先。どちらの認証情報も Git に入れない）
3. Apps Script エディタで `setup` を一度実行して権限を許可し、ウェブアプリとしてデプロイする
4. Cloudflare Pages（vision-personal-gym / vision.r080808@gmail.com）のシークレットに `TRIAL_WEBHOOK_URL` `TRIAL_WEBHOOK_SECRET` を登録
5. デプロイは、この作業フォルダの直下で `wrangler pages deploy out`（`functions/` も一緒に上がる）
6. 本番でテスト予約を1件送り、メール2通と台帳の行を確認して、テストの行を削除する

台帳は予約が入ったかを見るためのもので、編集は不要。
