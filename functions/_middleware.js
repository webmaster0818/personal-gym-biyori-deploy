// personal-gym-biyori.com の配信制御
// 2026-12-21 施主 mi26rock の決定で旧サイトは全ページ 410 Gone（後継は gymkurabe.com・301 ではつながない）。
// 2026-12-26 建て直し（施主 12/24 構成案承認・12/26 判断）：新しいURLだけを通し、それ以外（旧 /area/ /compare/ /concierge/ /db/ /faq/ /gym/ /price/ /review/ /about/ /privacy/ /terms/ /content-policy/ ほか）は 410 のまま。
// 公開前は、通したページにも X-Robots-Tag: noindex を付ける（ページ側の meta robots noindex と二重）。
// 公開する日は INDEXABLE を true にし、ソース側 app/site.ts の indexable も true にする（片方だけでは解除されない）。
const INDEXABLE = false;

// 新サイトのページ（末尾スラッシュつき）。ページを増やしたらここにも足す
const PAGES = [
  "/unei/",
  "/henshu-hoshin/",
  "/kojin-joho/",
  "/nayami/sango-undo/",
  "/nayami/youtsuu-kintore/",
  "/nayami/katakori-nekoze/",
  "/nayami/teitaiki/",
  "/nayami/50dai-diet/",
  "/nayami/kounenki/",
  "/nayami/onaka-naizoushibou/",
  "/nayami/undou-busoku/",
  "/nayami/koureisha-kintore/",
];

// 先に公開する9本（施主許可済み）。INDEXABLE が false の間も、ここに載せたページには X-Robots-Tag: noindex を付けない。
// ソース側は各 page.tsx の metadata.robots で index にしている（両方そろって解除）
const INDEXABLE_PAGES = new Set([
  "/nayami/sango-undo/",
  "/nayami/youtsuu-kintore/",
  "/nayami/katakori-nekoze/",
  "/nayami/teitaiki/",
  "/nayami/50dai-diet/",
  "/nayami/kounenki/",
  "/nayami/onaka-naizoushibou/",
  "/nayami/undou-busoku/",
  "/nayami/koureisha-kintore/",
]);

function isIndexablePage(pathname) {
  for (const dir of INDEXABLE_PAGES) {
    if (pathname === dir || pathname === dir.slice(0, -1)) return true;
    if (pathname.startsWith(dir) && PAGE_FILE.test(pathname.slice(dir.length))) return true;
  }
  return false;
}

// ページのディレクトリ内で配信してよいファイル（静的書き出しの HTML と、画面遷移用の RSC ファイル）
const PAGE_FILE = /^(index\.html|index\.txt|__next\.[A-Za-z0-9._-]+\.txt)$/;

function classify(pathname) {
  if (pathname === "/robots.txt" || /^\/google[0-9a-f]+\.html$/.test(pathname)) return "plain";
  if (pathname === "/sitemap.xml") return "page";
  if (pathname.startsWith("/_next/")) return "page";
  if (pathname === "/" || PAGE_FILE.test(pathname.slice(1))) return "page";
  for (const dir of PAGES) {
    if (pathname === dir || pathname === dir.slice(0, -1)) return "page";
    if (pathname.startsWith(dir) && PAGE_FILE.test(pathname.slice(dir.length))) return "page";
  }
  return null;
}

export async function onRequest(context) {
  const { pathname } = new URL(context.request.url);
  const kind = classify(pathname);
  if (kind === "plain") return context.next();
  if (kind === "page") {
    const res = await context.next();
    if (INDEXABLE || isIndexablePage(pathname)) return res;
    const out = new Response(res.body, res);
    out.headers.set("x-robots-tag", "noindex");
    return out;
  }
  const body = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>このページは終了しました</title></head><body style="font-family:sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;line-height:1.8"><h1>このページは終了しました</h1><p>このページは、2026年12月21日に掲載を終了しました。ご利用いただき、ありがとうございました。</p></body></html>`;
  return new Response(body, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
}
