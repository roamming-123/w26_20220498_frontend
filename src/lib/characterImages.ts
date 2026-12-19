// 도깨비 공식 사이트 캐릭터 이미지 URL (사용자가 제공한 실제 URL + 이름 매핑)
// 주의: 카카오게임즈/공식 사이트 에셋은 저작권/이용정책 적용 대상일 수 있습니다.

export const CHARACTER_IMAGE_BY_NAME: Record<string, string> = {
  // 실제 캐릭터명
  '홍라희': 'https://dokkaebi.kakaogames.com/assets/images/img-character-01-motion-BSx0FAt8.webp',
  '여흘': 'https://dokkaebi.kakaogames.com/assets/images/img-character-02-motion-B5BRb3F1.webp',
  '소운': 'https://dokkaebi.kakaogames.com/assets/images/img-character-05-motion-C_zAHiKT.webp', // 05 소운 우선
  '몽련': 'https://dokkaebi.kakaogames.com/assets/images/img-character-04-motion-ioMyqxV5.webp', // 04 캐릭터 몽련
  '괴량': 'https://dokkaebi.kakaogames.com/assets/images/img-skill-motion-04-CQvuzcKs.webp', // 04 괴량 스킬
  '해일': 'https://dokkaebi.kakaogames.com/assets/images/img-character-06-motion-CFtEguc9.webp',
  '강이태': 'https://dokkaebi.kakaogames.com/assets/images/img-character-07-motion-4Q1FbEAu.webp',
  '아산': 'https://dokkaebi.kakaogames.com/assets/images/img-character-08-motion-s86xdG_B.webp',

  // DB에 오타로 저장된 이름 → 실제 캐릭터 이미지로 연결
  '홍미희': 'https://dokkaebi.kakaogames.com/assets/images/img-character-01-motion-BSx0FAt8.webp', // 홍라희
  '해월': 'https://dokkaebi.kakaogames.com/assets/images/img-character-06-motion-CFtEguc9.webp', // 해일
}

// 소운은 03, 05 둘 다 있어 배열로도 보관
export const CHARACTER_IMAGES_BY_NAME: Record<string, string[]> = {
  '소운': [
    'https://dokkaebi.kakaogames.com/assets/images/img-character-03-motion-C-vOqnuM.webp',
    'https://dokkaebi.kakaogames.com/assets/images/img-character-05-motion-C_zAHiKT.webp',
  ],
}

export function getCharacterImage(name: string, _id?: string): string | undefined {
  // 캐릭터 이름 기준으로 이미지를 찾습니다. (id는 호환용 인자)
  return CHARACTER_IMAGE_BY_NAME[name.trim()]
}
