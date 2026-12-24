/** 마지막 글자의 받침 번호. 0이면 받침 없음, 한글이 아니면 null */
function finalConsonant(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code < 0 || code > 11171 ? null : code % 28;
}

/** 마지막 글자의 받침에 맞춰 주격 조사 '이/가'를 붙임 */
export function withSubjectParticle(word: string) {
  const final = finalConsonant(word);
  if (final === null) return `${word}이(가)`;
  return word + (final ? '이' : '가');
}

/** 보조사 '은/는' */
export function withTopicParticle(word: string) {
  const final = finalConsonant(word);
  if (final === null) return `${word}은(는)`;
  return word + (final ? '은' : '는');
}

/** '으로/로'. 'ㄹ' 받침에는 '로'를 씀 */
export function withDirectionParticle(word: string) {
  const final = finalConsonant(word);
  if (final === null) return `${word}(으)로`;
  return word + (final && final !== 8 ? '으로' : '로');
}
