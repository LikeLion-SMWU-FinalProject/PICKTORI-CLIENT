import type { ShareMessage } from '@/types/results';

type Link = { webUrl: string; mobileWebUrl: string };
type KakaoSDK = {
  isInitialized(): boolean;
  init(key: string): void;
  Share: {
    sendDefault(settings: {
      objectType: 'text';
      text: string;
      link: Link;
      buttons: { title: string; link: Link }[];
    }): void;
  };
};
let pending: Promise<KakaoSDK> | undefined;
function sdk() {
  return (window as Window & { Kakao?: KakaoSDK }).Kakao;
}

export function loadKakaoShare() {
  if (pending) return pending;
  const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY?.trim();
  if (!key) return Promise.reject(new Error('Missing Kakao JavaScript key'));
  const script = document.createElement('script');
  pending = new Promise<KakaoSDK>((resolve, reject) => {
    const timer = window.setTimeout(fail, 12000);
    function fail() {
      clearTimeout(timer);
      reject(new Error('Kakao Share unavailable'));
    }
    const initialize = () => {
      clearTimeout(timer);
      try {
        const kakao = sdk();
        if (!kakao) return fail();
        if (!kakao.isInitialized()) kakao.init(key);
        if (!kakao.Share?.sendDefault) return fail();
        resolve(kakao);
      } catch {
        fail();
      }
    };
    if (sdk()) return initialize();
    script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
    script.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';
    script.crossOrigin = 'anonymous';
    script.onload = initialize;
    script.onerror = fail;
    document.head.append(script);
  }).catch((err) => {
    pending = undefined;
    script.remove();
    throw err;
  });
  return pending;
}

export async function sendKakaoMessage(message: ShareMessage) {
  const url = new URL(message.url);
  if (url.origin !== window.location.origin || !/^\/(r|results)\/[^/]+$/.test(url.pathname))
    throw new Error('Invalid share link');
  const current = sdk();
  const kakao = current?.isInitialized() ? current : await loadKakaoShare();
  const link = { webUrl: url.href, mobileWebUrl: url.href };
  await kakao.Share.sendDefault({
    objectType: 'text',
    text: [message.title, message.description].filter(Boolean).join('\n'),
    link,
    buttons: [{ title: message.button, link }],
  });
}
