#!/usr/bin/env node
// AI 이미지 생성(Gemini 이미지 모델). 숏츠 장면 배경용 세로 일러스트를 만든다.
// 사용: node tools/gen_image.js "<프롬프트>" <출력.png> [가로세로비, 기본 9:16]
// 키: 환경 변수 GEMINI_API_KEY, 없으면 /root/.config/ringside/gemini_key(저장소 밖, 커밋 금지)
// 원칙: 실존 인물의 얼굴·실사 초상은 만들지 않는다. 이미지 안에 글자·숫자·로고를 넣지 않는다.
const fs = require('fs');
const path = require('path');

const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
const GUARD = ' Stylized cinematic digital illustration, dramatic rim lighting, dark background with gold and red accents. '
  + 'No recognizable real person, no face details (silhouette, back view or shadowed face only). '
  + 'Absolutely no text, letters, numbers, logos, watermarks or brand marks anywhere in the image.';

function key() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const f = '/root/.config/ringside/gemini_key';
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trim();
  throw new Error('Gemini 키가 없습니다(GEMINI_API_KEY 또는 /root/.config/ringside/gemini_key).');
}

async function generate(prompt, out, aspect = '9:16') {
  const body = {
    contents: [{ parts: [{ text: prompt + GUARD }] }],
    generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: aspect } },
  };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key() },
      body: JSON.stringify(body),
    });
    const j = await res.json();
    if (!res.ok) {
      if (attempt < 3 && res.status >= 500) { await new Promise((r) => setTimeout(r, 3000 * attempt)); continue; }
      throw new Error(`이미지 생성 실패 ${res.status}: ${(j.error && j.error.message) || ''}`.slice(0, 300));
    }
    const parts = (((j.candidates || [])[0] || {}).content || {}).parts || [];
    const img = parts.find((p) => p.inlineData && p.inlineData.data);
    if (!img) {
      if (attempt < 3) continue;
      throw new Error('응답에 이미지가 없습니다: ' + JSON.stringify(j).slice(0, 300));
    }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(img.inlineData.data, 'base64'));
    return out;
  }
}

module.exports = { generate };

if (require.main === module) {
  const [prompt, out, aspect] = process.argv.slice(2);
  if (!prompt || !out) { console.error('사용: node tools/gen_image.js "<프롬프트>" <출력.png> [9:16]'); process.exit(1); }
  generate(prompt, out, aspect).then((f) => console.log(f)).catch((e) => { console.error(e.message); process.exit(1); });
}
