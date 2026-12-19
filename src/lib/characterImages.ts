// 도깨비 공식 사이트 캐릭터 이미지 URL (사용자가 제공한 실제 URL)
// 주의: 카카오게임즈/공식 사이트 에셋은 저작권/이용정책 적용 대상일 수 있습니다.
// 배포 전 권한/정책 확인 권장.

export const CHARACTER_IMAGE_BY_NAME: Record<string, string> = {
  // 공식 캐릭터명 기준
  '해일': 'https://dokkaebi.kakaogames.com/assets/images/img-character-01-motion-BSx0FAt8.webp',
  '근우': 'https://dokkaebi.kakaogames.com/assets/images/img-character-02-motion-B5BRb3F1.webp',
  '해월': 'https://dokkaebi.kakaogames.com/assets/images/img-character-03-motion-C-vOqnuM.webp',
  '몽련': 'https://dokkaebi.kakaogames.com/assets/images/img-skill-motion-04-CQvuzcKs.webp', // 사용자가 추가로 제공한 04 스킬 모션
  '호림': 'https://dokkaebi.kakaogames.com/assets/images/img-character-05-motion-C_zAHiKT.webp',
  '매화': 'https://dokkaebi.kakaogames.com/assets/images/img-character-06-motion-CFtEguc9.webp',
  '바쿠': 'https://dokkaebi.kakaogames.com/assets/images/img-character-07-motion-4Q1FbEAu.webp',
  '전령': 'https://dokkaebi.kakaogames.com/assets/images/img-character-08-motion-s86xdG_B.webp',
}

// 배포된 앱의 실제 캐릭터 ID 기준 매핑 (이름이 달라도 ID로 정확히 표시)
export const CHARACTER_IMAGE_BY_ID: Record<string, string> = {
  '340777b4-671d-4ede-b27c-9e319eb644c2': 'https://dokkaebi.kakaogames.com/assets/images/img-character-01-motion-BSx0FAt8.webp', // 해일 (낭월문/수제자)
  '2d897140-44de-4873-b77e-5aec6da4cfa3': 'https://dokkaebi.kakaogames.com/assets/images/img-character-02-motion-B5BRb3F1.webp', // 근우 (낭월문/차석 도사)
  'c9ee4737-9bf7-4dcf-b0f8-343c11b03062': 'https://dokkaebi.kakaogames.com/assets/images/img-character-03-motion-C-vOqnuM.webp', // 해월 (낭월문/수습 도사)
  'a62456b5-241e-4cab-af2b-62037516594a': 'https://dokkaebi.kakaogames.com/assets/images/img-skill-motion-04-CQvuzcKs.webp', // 몽련 (귀수사/수제자) - 사용자가 제공한 04 스킬 모션
  '4370f10b-7a03-4a0e-b798-9f1b1e188e7e': 'https://dokkaebi.kakaogames.com/assets/images/img-character-05-motion-C_zAHiKT.webp', // 호림 (귀수사/수장)
  '866a2920-338c-487a-99bf-ddc6afba1cd0': 'https://dokkaebi.kakaogames.com/assets/images/img-character-06-motion-CFtEguc9.webp', // 매화 (영산장)
  '75fceb16-eef7-4457-9d9c-29ef7fec11a1': 'https://dokkaebi.kakaogames.com/assets/images/img-character-07-motion-4Q1FbEAu.webp', // 바쿠 (주천방/장로)
  'f985870e-e4fc-4e77-9e5b-1ca077f4a8a4': 'https://dokkaebi.kakaogames.com/assets/images/img-character-08-motion-s86xdG_B.webp', // 전령
  // '64321eeb-1ada-43b9-9d6a-47a33cd4cd5f': 객주상 - 제공된 이미지 URL 없음
}

export function getCharacterImage(name: string, id?: string): string | undefined {
  const normalizedName = name.trim()
  const byName = CHARACTER_IMAGE_BY_NAME[normalizedName]
  if (byName) return byName
  if (id) return CHARACTER_IMAGE_BY_ID[id]
  return undefined
}
