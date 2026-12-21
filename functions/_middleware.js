// 2026-12-21 施主 mi26rock の決定（11/17 出直し・12/21「公開してください」）により、
// personal-gym-biyori.com は全ページ 410 Gone。後継サイトは gymkurabe.com（301 ではつながない）。
// Search Console の確認ファイルと robots.txt だけは通す（410 を Google に見せるため）。
export async function onRequest(context) {
  const { pathname } = new URL(context.request.url);
  if (/^\/google[0-9a-f]+\.html$/.test(pathname) || pathname === "/robots.txt") {
    return context.next();
  }
  const body = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>このサイトは終了しました</title></head><body style="font-family:sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.8"><h1>このサイトは終了しました</h1><p>パーソナルジムびより（personal-gym-biyori.com）は、2026年12月21日に掲載を終了しました。ご利用いただき、ありがとうございました。</p></body></html>`;
  return new Response(body, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
}
