import { useMemo, useState } from 'react'
import { useEnglishHint } from '../englishHintContext'

// 한글 왕초보 코스 — 한글을 전혀 모르는 외국인을 위한 첫 단계.
// 글자 카드 → 듣기(speechSynthesis, 서버 비용 없음) → 4지선다 퀴즈 → 완료.
// 진행 상태는 localStorage에만 저장하므로 로그인 없이 사용할 수 있다.

const STORAGE_KEY = 'ktalk.hangul.v1'

// 발음 표기: 영어 로마자(roman), 베트남어식 안내(vi), 스페인어·포르투갈어 안내(GUIDE_ES/PT). 다른 언어는 로마자를 기본으로 쓴다.
// speak: 음성으로 읽어줄 음절/단어 (자모 단독으로는 TTS가 제대로 읽지 못한다)
const VOWELS = [
  { char: 'ㅏ', roman: 'a', vi: 'a (như "ba")', speak: '아', example: '아기', exEn: 'baby', exVi: 'em bé' },
  { char: 'ㅑ', roman: 'ya', vi: 'ya', speak: '야', example: '야구', exEn: 'baseball', exVi: 'bóng chày' },
  { char: 'ㅓ', roman: 'eo', vi: 'ơ', speak: '어', example: '어머니', exEn: 'mother', exVi: 'mẹ' },
  { char: 'ㅕ', roman: 'yeo', vi: 'yơ', speak: '여', example: '여자', exEn: 'woman', exVi: 'phụ nữ' },
  { char: 'ㅗ', roman: 'o', vi: 'ô', speak: '오', example: '오이', exEn: 'cucumber', exVi: 'dưa chuột' },
  { char: 'ㅛ', roman: 'yo', vi: 'yô', speak: '요', example: '요리', exEn: 'cooking', exVi: 'nấu ăn' },
  { char: 'ㅜ', roman: 'u', vi: 'u', speak: '우', example: '우유', exEn: 'milk', exVi: 'sữa' },
  { char: 'ㅠ', roman: 'yu', vi: 'yu', speak: '유', example: '휴지', exEn: 'tissue', exVi: 'khăn giấy' },
  { char: 'ㅡ', roman: 'eu', vi: 'ư', speak: '으', example: '음식', exEn: 'food', exVi: 'đồ ăn' },
  { char: 'ㅣ', roman: 'i', vi: 'i', speak: '이', example: '이름', exEn: 'name', exVi: 'tên' },
]

const CONSONANTS = [
  { char: 'ㄱ', roman: 'g / k', vi: 'g / k nhẹ', speak: '가', example: '가방', exEn: 'bag', exVi: 'cặp, túi' },
  { char: 'ㄴ', roman: 'n', vi: 'n', speak: '나', example: '나무', exEn: 'tree', exVi: 'cây' },
  { char: 'ㄷ', roman: 'd / t', vi: 'đ / t', speak: '다', example: '다리', exEn: 'leg / bridge', exVi: 'chân / cầu' },
  { char: 'ㄹ', roman: 'r / l', vi: 'r / l', speak: '라', example: '라면', exEn: 'ramyeon (instant noodles)', exVi: 'mì gói' },
  { char: 'ㅁ', roman: 'm', vi: 'm', speak: '마', example: '모자', exEn: 'hat', exVi: 'mũ' },
  { char: 'ㅂ', roman: 'b / p', vi: 'b / p', speak: '바', example: '바나나', exEn: 'banana', exVi: 'chuối' },
  { char: 'ㅅ', roman: 's', vi: 's / x', speak: '사', example: '사과', exEn: 'apple', exVi: 'táo' },
  { char: 'ㅇ', roman: 'silent / -ng', vi: 'đầu âm tiết: không đọc, cuối: ng', speak: '아', example: '아이', exEn: 'child', exVi: 'đứa trẻ' },
  { char: 'ㅈ', roman: 'j', vi: 'ch / j nhẹ', speak: '자', example: '자동차', exEn: 'car', exVi: 'ô tô' },
  { char: 'ㅊ', roman: 'ch', vi: 'ch (bật hơi)', speak: '차', example: '치마', exEn: 'skirt', exVi: 'váy' },
  { char: 'ㅋ', roman: 'k', vi: 'kh / k (bật hơi)', speak: '카', example: '커피', exEn: 'coffee', exVi: 'cà phê' },
  { char: 'ㅌ', roman: 't', vi: 'th / t (bật hơi)', speak: '타', example: '토마토', exEn: 'tomato', exVi: 'cà chua' },
  { char: 'ㅍ', roman: 'p', vi: 'ph / p (bật hơi)', speak: '파', example: '피자', exEn: 'pizza', exVi: 'pizza' },
  { char: 'ㅎ', roman: 'h', vi: 'h', speak: '하', example: '하늘', exEn: 'sky', exVi: 'bầu trời' },
]

const SYLLABLES = [
  { char: '가', roman: 'ga', vi: 'ga', speak: '가', example: '가다', exEn: 'to go', exVi: 'đi' },
  { char: '나', roman: 'na', vi: 'na', speak: '나', example: '나라', exEn: 'country', exVi: 'đất nước' },
  { char: '다', roman: 'da', vi: 'đa', speak: '다', example: '다리', exEn: 'leg / bridge', exVi: 'chân / cầu' },
  { char: '라', roman: 'ra', vi: 'ra', speak: '라', example: '라면', exEn: 'ramyeon', exVi: 'mì gói' },
  { char: '마', roman: 'ma', vi: 'ma', speak: '마', example: '마을', exEn: 'village', exVi: 'làng' },
  { char: '바', roman: 'ba', vi: 'ba', speak: '바', example: '바다', exEn: 'sea', exVi: 'biển' },
  { char: '사', roman: 'sa', vi: 'sa', speak: '사', example: '사람', exEn: 'person', exVi: 'người' },
  { char: '아', roman: 'a', vi: 'a', speak: '아', example: '아기', exEn: 'baby', exVi: 'em bé' },
  { char: '자', roman: 'ja', vi: 'cha', speak: '자', example: '자리', exEn: 'seat / place', exVi: 'chỗ ngồi' },
  { char: '차', roman: 'cha', vi: 'cha (bật hơi)', speak: '차', example: '자동차', exEn: 'car', exVi: 'ô tô' },
  { char: '카', roman: 'ka', vi: 'kha', speak: '카', example: '카드', exEn: 'card', exVi: 'thẻ' },
  { char: '타', roman: 'ta', vi: 'tha', speak: '타', example: '타다', exEn: 'to ride', exVi: 'đi (xe), cưỡi' },
  { char: '파', roman: 'pa', vi: 'pha', speak: '파', example: '파도', exEn: 'wave', exVi: 'sóng biển' },
  { char: '하', roman: 'ha', vi: 'ha', speak: '하', example: '하늘', exEn: 'sky', exVi: 'bầu trời' },
]

const BATCHIM = [
  { char: '밥', roman: 'bap', vi: 'bạp', speak: '밥', example: '밥', exEn: 'rice / meal', exVi: 'cơm' },
  { char: '집', roman: 'jip', vi: 'chịp', speak: '집', example: '집', exEn: 'house', exVi: 'nhà' },
  { char: '책', roman: 'chaek', vi: 'chéc', speak: '책', example: '책', exEn: 'book', exVi: 'sách' },
  { char: '물', roman: 'mul', vi: 'mun', speak: '물', example: '물', exEn: 'water', exVi: 'nước' },
  { char: '산', roman: 'san', vi: 'san', speak: '산', example: '산', exEn: 'mountain', exVi: 'núi' },
  { char: '강', roman: 'gang', vi: 'kang', speak: '강', example: '강', exEn: 'river', exVi: 'sông' },
  { char: '문', roman: 'mun', vi: 'mun', speak: '문', example: '문', exEn: 'door', exVi: 'cửa' },
  { char: '손', roman: 'son', vi: 'sôn', speak: '손', example: '손', exEn: 'hand', exVi: 'tay' },
  { char: '눈', roman: 'nun', vi: 'nun', speak: '눈', example: '눈', exEn: 'eye / snow', exVi: 'mắt / tuyết' },
  { char: '입', roman: 'ip', vi: 'ịp', speak: '입', example: '입', exEn: 'mouth', exVi: 'miệng' },
  { char: '옷', roman: 'ot', vi: 'ốt', speak: '옷', example: '옷', exEn: 'clothes', exVi: 'quần áo' },
  { char: '길', roman: 'gil', vi: 'kin', speak: '길', example: '길', exEn: 'road', exVi: 'đường' },
]

const WORDS = [
  { char: '물', roman: 'mul', vi: 'nước', speak: '물', example: '물', exEn: 'water', exVi: 'nước' },
  { char: '밥', roman: 'bap', vi: 'cơm', speak: '밥', example: '밥', exEn: 'rice / meal', exVi: 'cơm' },
  { char: '집', roman: 'jip', vi: 'nhà', speak: '집', example: '집', exEn: 'house', exVi: 'nhà' },
  { char: '학교', roman: 'hakgyo', vi: 'trường học', speak: '학교', example: '학교', exEn: 'school', exVi: 'trường học' },
  { char: '친구', roman: 'chingu', vi: 'bạn', speak: '친구', example: '친구', exEn: 'friend', exVi: 'bạn' },
  { char: '선생님', roman: 'seonsaengnim', vi: 'thầy/cô giáo', speak: '선생님', example: '선생님', exEn: 'teacher', exVi: 'thầy/cô giáo' },
  { char: '학생', roman: 'haksaeng', vi: 'học sinh', speak: '학생', example: '학생', exEn: 'student', exVi: 'học sinh' },
  { char: '시장', roman: 'sijang', vi: 'chợ', speak: '시장', example: '시장', exEn: 'market', exVi: 'chợ' },
  { char: '버스', roman: 'beoseu', vi: 'xe buýt', speak: '버스', example: '버스', exEn: 'bus', exVi: 'xe buýt' },
  { char: '지하철', roman: 'jihacheol', vi: 'tàu điện ngầm', speak: '지하철', example: '지하철', exEn: 'subway', exVi: 'tàu điện ngầm' },
  { char: '병원', roman: 'byeongwon', vi: 'bệnh viện', speak: '병원', example: '병원', exEn: 'hospital', exVi: 'bệnh viện' },
  { char: '약국', roman: 'yakguk', vi: 'hiệu thuốc', speak: '약국', example: '약국', exEn: 'pharmacy', exVi: 'hiệu thuốc' },
  { char: '음식', roman: 'eumsik', vi: 'đồ ăn', speak: '음식', example: '음식', exEn: 'food', exVi: 'đồ ăn' },
  { char: '커피', roman: 'keopi', vi: 'cà phê', speak: '커피', example: '커피', exEn: 'coffee', exVi: 'cà phê' },
  { char: '우유', roman: 'uyu', vi: 'sữa', speak: '우유', example: '우유', exEn: 'milk', exVi: 'sữa' },
  { char: '사과', roman: 'sagwa', vi: 'táo', speak: '사과', example: '사과', exEn: 'apple', exVi: 'táo' },
  { char: '바나나', roman: 'banana', vi: 'chuối', speak: '바나나', example: '바나나', exEn: 'banana', exVi: 'chuối' },
  { char: '책', roman: 'chaek', vi: 'sách', speak: '책', example: '책', exEn: 'book', exVi: 'sách' },
  { char: '돈', roman: 'don', vi: 'tiền', speak: '돈', example: '돈', exEn: 'money', exVi: 'tiền' },
  { char: '시간', roman: 'sigan', vi: 'thời gian', speak: '시간', example: '시간', exEn: 'time', exVi: 'thời gian' },
]

// 스페인어·브라질 포르투갈어 발음 안내와 예시 단어 뜻 (AI 초안, 원어민 검수 전).
// 로마자와 같은 소리는 roman을 그대로 쓰고, 다른 것만 여기에 둔다.
const GUIDE_ES = {
  'ㅓ': 'eo (o abierta)', 'ㅕ': 'yeo', 'ㅡ': 'eu (sin equivalente)',
  'ㄱ': 'g / k suave', 'ㄷ': 'd / t suave', 'ㄹ': 'r suave / l', 'ㅂ': 'b / p suave',
  'ㅇ': 'silenciosa / -ng', 'ㅈ': 'ch suave', 'ㅊ': 'ch fuerte', 'ㅋ': 'k fuerte',
  'ㅌ': 't fuerte', 'ㅍ': 'p fuerte', 'ㅎ': 'j suave',
  '자': 'cha suave', '차': 'cha fuerte', '카': 'ka fuerte', '타': 'ta fuerte', '파': 'pa fuerte', '하': 'ja suave',
}
const GUIDE_PT = {
  'ㅓ': 'eo (ó aberto)', 'ㅕ': 'yeo', 'ㅡ': 'eu (sem equivalente)',
  'ㄱ': 'g / k suave', 'ㄷ': 'd / t suave', 'ㄹ': 'r suave / l', 'ㅂ': 'b / p suave',
  'ㅇ': 'silencioso / -ng', 'ㅈ': 'dj suave', 'ㅊ': 'tch forte', 'ㅋ': 'k forte',
  'ㅌ': 't forte', 'ㅍ': 'p forte', 'ㅎ': 'r aspirado',
  '자': 'dja suave', '차': 'tcha forte', '카': 'ka forte', '타': 'ta forte', '파': 'pa forte', '하': 'ra aspirado',
}
// 예시 단어 뜻: example 단어 기준 (같은 단어는 뜻이 같음)
const MEANING_ES = {
  '아기': 'bebé', '야구': 'béisbol', '어머니': 'madre', '여자': 'mujer', '오이': 'pepino',
  '요리': 'cocina / comida', '우유': 'leche', '휴지': 'pañuelo de papel', '음식': 'comida', '이름': 'nombre',
  '가방': 'bolso / mochila', '나무': 'árbol', '다리': 'pierna / puente', '라면': 'ramyeon (fideos instantáneos)',
  '모자': 'gorra / sombrero', '바나나': 'banana', '사과': 'manzana', '아이': 'niño', '자동차': 'coche',
  '치마': 'falda', '커피': 'café', '토마토': 'tomate', '피자': 'pizza', '하늘': 'cielo',
  '가다': 'ir', '나라': 'país', '마을': 'pueblo', '바다': 'mar', '사람': 'persona', '자리': 'lugar / asiento',
  '카드': 'tarjeta', '타다': 'subir / montar', '파도': 'ola',
  '밥': 'arroz / comida', '집': 'casa', '책': 'libro', '물': 'agua', '산': 'montaña', '강': 'río',
  '문': 'puerta', '손': 'mano', '눈': 'ojo / nieve', '입': 'boca', '옷': 'ropa', '길': 'camino',
  '학교': 'escuela', '친구': 'amigo', '선생님': 'profesor', '학생': 'estudiante', '시장': 'mercado',
  '버스': 'autobús', '지하철': 'metro', '병원': 'hospital', '약국': 'farmacia', '돈': 'dinero', '시간': 'tiempo',
}
const MEANING_PT = {
  '아기': 'bebê', '야구': 'beisebol', '어머니': 'mãe', '여자': 'mulher', '오이': 'pepino',
  '요리': 'culinária / comida', '우유': 'leite', '휴지': 'lenço de papel', '음식': 'comida', '이름': 'nome',
  '가방': 'bolsa / mochila', '나무': 'árvore', '다리': 'perna / ponte', '라면': 'ramyeon (macarrão instantâneo)',
  '모자': 'boné / chapéu', '바나나': 'banana', '사과': 'maçã', '아이': 'criança', '자동차': 'carro',
  '치마': 'saia', '커피': 'café', '토마토': 'tomate', '피자': 'pizza', '하늘': 'céu',
  '가다': 'ir', '나라': 'país', '마을': 'vila / aldeia', '바다': 'mar', '사람': 'pessoa', '자리': 'lugar / assento',
  '카드': 'cartão', '타다': 'andar / pegar', '파도': 'onda',
  '밥': 'arroz / refeição', '집': 'casa', '책': 'livro', '물': 'água', '산': 'montanha', '강': 'rio',
  '문': 'porta', '손': 'mão', '눈': 'olho / neve', '입': 'boca', '옷': 'roupa', '길': 'caminho',
  '학교': 'escola', '친구': 'amigo', '선생님': 'professor', '학생': 'aluno', '시장': 'mercado',
  '버스': 'ônibus', '지하철': 'metrô', '병원': 'hospital', '약국': 'farmácia', '돈': 'dinheiro', '시간': 'tempo',
}
function guideOf(item, lang) {
  if (lang === 'vi') return item.vi
  if (lang === 'es') return GUIDE_ES[item.char] || item.roman
  if (lang === 'pt') return GUIDE_PT[item.char] || item.roman
  return item.roman
}
function meaningOf(item, lang) {
  if (lang === 'vi') return item.exVi
  if (lang === 'es') return MEANING_ES[item.example] || item.exEn
  if (lang === 'pt') return MEANING_PT[item.example] || item.exEn
  return item.exEn
}

const LESSONS = [
  {
    id: 'vowels', step: 1, items: VOWELS,
    title: { ko: '모음 10개', en: '10 Vowels', vi: '10 nguyên âm', id: '10 Vokal', th: 'สระ 10 ตัว', zh: '10个元音', ja: '母音10個', es: '10 vocales', pt: '10 vogais' },
    desc: {
      ko: '한글의 소리는 모음에서 시작해요. 카드를 눌러 소리를 들어보세요.',
      en: 'Korean sounds start with vowels. Tap a card to hear the sound.',
      vi: 'Âm tiếng Hàn bắt đầu từ nguyên âm. Nhấn vào thẻ để nghe.',
      id: 'Bunyi bahasa Korea dimulai dari vokal. Ketuk kartu untuk mendengar.',
      th: 'เสียงภาษาเกาหลีเริ่มจากสระ แตะการ์ดเพื่อฟังเสียง',
      zh: '韩语的声音从元音开始。点击卡片听发音。',
      ja: '韓国語の音は母音から始まります。カードを押して音を聞きましょう。',
      es: 'Los sonidos del coreano empiezan con las vocales. Toca una tarjeta para escuchar.',
      pt: 'Os sons do coreano começam com as vogais. Toque num cartão para ouvir.',
    },
  },
  {
    id: 'consonants', step: 2, items: CONSONANTS,
    title: { ko: '자음 14개', en: '14 Consonants', vi: '14 phụ âm', id: '14 Konsonan', th: 'พยัญชนะ 14 ตัว', zh: '14个辅音', ja: '子音14個', es: '14 consonantes', pt: '14 consoantes' },
    desc: {
      ko: 'ㄱㄴㄷㄹ부터 ㅎ까지. 예시 음절과 함께 들어보세요.',
      en: 'From ㄱ to ㅎ. Listen with the example syllable.',
      vi: 'Từ ㄱ đến ㅎ. Nghe kèm âm tiết ví dụ.',
      id: 'Dari ㄱ sampai ㅎ. Dengarkan dengan suku kata contoh.',
      th: 'ตั้งแต่ ㄱ ถึง ㅎ ฟังพร้อมพยางค์ตัวอย่าง',
      zh: '从ㄱ到ㅎ。结合示例音节一起听。',
      ja: 'ㄱからㅎまで。例の音節と一緒に聞きましょう。',
      es: 'De ㄱ a ㅎ. Escucha con la sílaba de ejemplo.',
      pt: 'De ㄱ a ㅎ. Ouça com a sílaba de exemplo.',
    },
  },
  {
    id: 'syllables', step: 3, items: SYLLABLES,
    title: { ko: '가나다라 음절 조합', en: 'Building Syllables (가나다라)', vi: 'Ghép âm tiết 가나다라', id: 'Merangkai Suku Kata 가나다라', th: 'ผสมพยางค์ 가나다라', zh: '音节组合 가나다라', ja: '音節の組み合わせ 가나다라', es: 'Formar sílabas (가나다라)', pt: 'Formando sílabas (가나다라)' },
    desc: {
      ko: '자음 + 모음 = 한 글자. ㄱ + ㅏ = 가, ㄴ + ㅏ = 나. 이 원리 하나로 모든 글자를 읽을 수 있어요.',
      en: 'Consonant + vowel = one letter. ㄱ + ㅏ = 가, ㄴ + ㅏ = 나. This one rule lets you read every letter.',
      vi: 'Phụ âm + nguyên âm = một chữ. ㄱ + ㅏ = 가, ㄴ + ㅏ = 나. Chỉ một nguyên tắc này là đọc được mọi chữ.',
      id: 'Konsonan + vokal = satu huruf. ㄱ + ㅏ = 가, ㄴ + ㅏ = 나. Satu aturan ini untuk membaca semua huruf.',
      th: 'พยัญชนะ + สระ = หนึ่งตัวอักษร ㄱ + ㅏ = 가, ㄴ + ㅏ = 나 หลักการเดียวอ่านได้ทุกตัว',
      zh: '辅音 + 元音 = 一个字。ㄱ + ㅏ = 가，ㄴ + ㅏ = 나。掌握这一个原理就能读所有字。',
      ja: '子音 + 母音 = 一文字。ㄱ + ㅏ = 가、ㄴ + ㅏ = 나。この原理ひとつで全ての文字が読めます。',
      es: 'Consonante + vocal = una letra. ㄱ + ㅏ = 가, ㄴ + ㅏ = 나. Con esta regla puedes leer todas las letras.',
      pt: 'Consoante + vogal = uma letra. ㄱ + ㅏ = 가, ㄴ + ㅏ = 나. Com esta regra você lê todas as letras.',
    },
  },
  {
    id: 'batchim', step: 4, items: BATCHIM,
    title: { ko: '받침 기초', en: 'Final Consonants (받침)', vi: 'Phụ âm cuối (받침)', id: 'Konsonan Akhir (받침)', th: 'ตัวสะกดพื้นฐาน (받침)', zh: '收音基础 (받침)', ja: 'パッチム基礎', es: 'Consonantes finales (받침)', pt: 'Consoantes finais (받침)' },
    desc: {
      ko: '글자 아래에 자음이 하나 더 붙으면 받침이에요. 밥 = 바 + ㅂ. 끝소리를 짧게 끊어 읽어요.',
      en: 'A consonant under the letter is a final consonant (받침). 밥 = 바 + ㅂ. The ending sound is short and cut off.',
      vi: 'Phụ âm nằm dưới chữ gọi là 받침. 밥 = 바 + ㅂ. Âm cuối đọc ngắn và dứt.',
      id: 'Konsonan di bawah huruf disebut 받침. 밥 = 바 + ㅂ. Bunyi akhir dibaca pendek dan terputus.',
      th: 'พยัญชนะใต้ตัวอักษรคือตัวสะกด (받침) 밥 = 바 + ㅂ เสียงท้ายสั้นและตัดจบ',
      zh: '字下面的辅音叫收音（받침）。밥 = 바 + ㅂ。尾音短促收住。',
      ja: '文字の下に付く子音がパッチムです。밥 = 바 + ㅂ。終わりの音は短く切って読みます。',
      es: 'Una consonante debajo de la letra es consonante final (받침). 밥 = 바 + ㅂ. El sonido final es corto y cortado.',
      pt: 'Uma consoante embaixo da letra é consoante final (받침). 밥 = 바 + ㅂ. O som final é curto e cortado.',
    },
  },
  {
    id: 'words', step: 5, items: WORDS,
    title: { ko: '첫 단어 읽기 20개', en: 'Read Your First 20 Words', vi: 'Đọc 20 từ đầu tiên', id: 'Baca 20 Kata Pertamamu', th: 'อ่านคำแรก 20 คำ', zh: '读第一批20个单词', ja: '最初の単語20個を読む', es: 'Lee tus primeras 20 palabras', pt: 'Leia suas primeiras 20 palavras' },
    desc: {
      ko: '생활에서 매일 쓰는 단어예요. 글자를 보고 먼저 읽어본 뒤 소리를 확인하세요.',
      en: 'Everyday words. Try reading each one first, then check the sound.',
      vi: 'Những từ dùng hằng ngày. Hãy thử đọc trước rồi kiểm tra âm thanh.',
      id: 'Kata sehari-hari. Coba baca dulu, lalu periksa bunyinya.',
      th: 'คำที่ใช้ทุกวัน ลองอ่านก่อนแล้วค่อยฟังเสียงตรวจ',
      zh: '日常生活中每天用的词。先试着读，再听声音确认。',
      ja: '毎日使う生活単語です。まず読んでみてから音を確認しましょう。',
      es: 'Palabras de cada día. Intenta leerlas primero y luego escucha el sonido.',
      pt: 'Palavras do dia a dia. Tente ler primeiro e depois ouça o som.',
    },
  },
]

const UI = {
  courseTitle: { ko: '한글 왕초보 코스', en: 'Hangul for Absolute Beginners', vi: 'Khóa Hangul cho người mới bắt đầu', id: 'Kursus Hangul untuk Pemula', th: 'คอร์สฮันกึลสำหรับมือใหม่', zh: '韩文字母零基础课程', ja: 'ハングル超入門コース', es: 'Hangul para principiantes absolutos', pt: 'Hangul para iniciantes absolutos' },
  courseDesc: {
    ko: 'ㄱㄴㄷㄹ 가나다라부터 첫 단어까지, 5단계로 한글을 읽게 돼요. 로그인 없이 바로 시작하세요.',
    en: 'From ㄱㄴㄷㄹ and 가나다라 to your first words — read Hangul in 5 steps. No login needed.',
    vi: 'Từ ㄱㄴㄷㄹ, 가나다라 đến những từ đầu tiên — đọc được Hangul trong 5 bước. Không cần đăng nhập.',
    id: 'Dari ㄱㄴㄷㄹ dan 가나다라 sampai kata pertamamu — bisa membaca Hangul dalam 5 tahap. Tanpa login.',
    th: 'จาก ㄱㄴㄷㄹ และ 가나다라 ถึงคำแรกของคุณ อ่านฮันกึลได้ใน 5 ขั้น ไม่ต้องเข้าสู่ระบบ',
    zh: '从ㄱㄴㄷㄹ、가나다라到第一批单词，5步学会读韩文字母。无需登录。',
    ja: 'ㄱㄴㄷㄹ、가나다라から最初の単語まで、5ステップでハングルが読めるようになります。ログイン不要。',
    es: 'De ㄱㄴㄷㄹ y 가나다라 a tus primeras palabras: lee Hangul en 5 pasos. Sin registro.',
    pt: 'De ㄱㄴㄷㄹ e 가나다라 às suas primeiras palavras: leia Hangul em 5 passos. Sem cadastro.',
  },
  step: { ko: '단계', en: 'Step', vi: 'Bước', id: 'Tahap', th: 'ขั้นที่', zh: '第', ja: 'ステップ', es: 'Paso', pt: 'Passo' },
  done: { ko: '완료', en: 'Done', vi: 'Hoàn thành', id: 'Selesai', th: 'เสร็จแล้ว', zh: '完成', ja: '完了', es: 'Hecho', pt: 'Concluído' },
  start: { ko: '시작하기', en: 'Start', vi: 'Bắt đầu', id: 'Mulai', th: 'เริ่มเลย', zh: '开始', ja: '始める', es: 'Empezar', pt: 'Começar' },
  again: { ko: '다시 하기', en: 'Do it again', vi: 'Học lại', id: 'Ulangi', th: 'ทำอีกครั้ง', zh: '再学一次', ja: 'もう一度', es: 'Repetir', pt: 'Refazer' },
  backToList: { ko: '← 코스 목록', en: '← Course list', vi: '← Danh sách khóa học', id: '← Daftar kursus', th: '← รายการคอร์ส', zh: '← 课程列表', ja: '← コース一覧', es: '← Lista de cursos', pt: '← Lista de cursos' },
  tapToListen: { ko: '카드를 누르면 소리가 나와요', en: 'Tap a card to hear the sound', vi: 'Nhấn vào thẻ để nghe âm thanh', id: 'Ketuk kartu untuk mendengar bunyinya', th: 'แตะการ์ดเพื่อฟังเสียง', zh: '点击卡片听声音', ja: 'カードを押すと音が出ます', es: 'Toca una tarjeta para escuchar', pt: 'Toque num cartão para ouvir' },
  quizStart: { ko: '퀴즈 풀기 →', en: 'Take the quiz →', vi: 'Làm bài kiểm tra →', id: 'Ikuti kuis →', th: 'ทำแบบทดสอบ →', zh: '做测验 →', ja: 'クイズに挑戦 →', es: 'Hacer el quiz →', pt: 'Fazer o quiz →' },
  quizWhichSound: { ko: '이 글자의 소리는?', en: 'How does this letter sound?', vi: 'Chữ này đọc thế nào?', id: 'Bagaimana bunyi huruf ini?', th: 'ตัวอักษรนี้ออกเสียงอย่างไร?', zh: '这个字怎么读？', ja: 'この文字の音は？', es: '¿Cómo suena esta letra?', pt: 'Como soa esta letra?' },
  quizWhichMeaning: { ko: '이 단어의 뜻은?', en: 'What does this word mean?', vi: 'Từ này nghĩa là gì?', id: 'Apa arti kata ini?', th: 'คำนี้แปลว่าอะไร?', zh: '这个词是什么意思？', ja: 'この単語の意味は？', es: '¿Qué significa esta palabra?', pt: 'O que significa esta palavra?' },
  quizListen: { ko: '소리를 듣고 글자를 고르세요', en: 'Listen and choose the letter', vi: 'Nghe và chọn chữ đúng', id: 'Dengarkan dan pilih hurufnya', th: 'ฟังเสียงแล้วเลือกตัวอักษร', zh: '听声音，选出正确的字', ja: '音を聞いて文字を選んでください', es: 'Escucha y elige la letra', pt: 'Ouça e escolha a letra' },
  listenAgain: { ko: '🔊 다시 듣기', en: '🔊 Listen again', vi: '🔊 Nghe lại', id: '🔊 Dengarkan lagi', th: '🔊 ฟังอีกครั้ง', zh: '🔊 再听一次', ja: '🔊 もう一度聞く', es: '🔊 Escuchar de nuevo', pt: '🔊 Ouvir de novo' },
  correct: { ko: '정답이에요! 🎉', en: 'Correct! 🎉', vi: 'Đúng rồi! 🎉', id: 'Benar! 🎉', th: 'ถูกต้อง! 🎉', zh: '答对了！🎉', ja: '正解です！🎉', es: '¡Correcto! 🎉', pt: 'Correto! 🎉' },
  wrong: { ko: '아쉬워요. 정답은', en: 'Not quite. The answer is', vi: 'Chưa đúng. Đáp án là', id: 'Belum tepat. Jawabannya', th: 'ยังไม่ถูก คำตอบคือ', zh: '差一点。正确答案是', ja: '惜しい。正解は', es: 'Casi. La respuesta es', pt: 'Quase. A resposta é' },
  next: { ko: '다음 →', en: 'Next →', vi: 'Tiếp theo →', id: 'Berikutnya →', th: 'ต่อไป →', zh: '下一题 →', ja: '次へ →', es: 'Siguiente →', pt: 'Próxima →' },
  result: { ko: '레슨 완료!', en: 'Lesson complete!', vi: 'Hoàn thành bài học!', id: 'Pelajaran selesai!', th: 'เรียนจบแล้ว!', zh: '课程完成！', ja: 'レッスン完了！', es: '¡Lección completa!', pt: 'Lição concluída!' },
  score: { ko: '점수', en: 'Score', vi: 'Điểm', id: 'Skor', th: 'คะแนน', zh: '得分', ja: 'スコア', es: 'Puntuación', pt: 'Pontuação' },
  nextLesson: { ko: '다음 단계 →', en: 'Next step →', vi: 'Bước tiếp theo →', id: 'Tahap berikutnya →', th: 'ขั้นต่อไป →', zh: '下一步 →', ja: '次のステップ →', es: 'Siguiente paso →', pt: 'Próximo passo →' },
  retryQuiz: { ko: '퀴즈 다시 풀기', en: 'Retry the quiz', vi: 'Làm lại bài kiểm tra', id: 'Ulangi kuis', th: 'ทำแบบทดสอบอีกครั้ง', zh: '重新做测验', ja: 'クイズをもう一度', es: 'Repetir el quiz', pt: 'Refazer o quiz' },
  progress: { ko: '진행', en: 'Progress', vi: 'Tiến độ', id: 'Progres', th: 'ความก้าวหน้า', zh: '进度', ja: '進捗', es: 'Progreso', pt: 'Progresso' },
}

function t(dict, lang) {
  return dict[lang] || dict.en || dict.ko
}

function speak(text) {
  try {
    const synth = window.speechSynthesis
    if (!synth) return
    synth.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'ko-KR'
    utter.rate = 0.8
    const koVoice = synth.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('ko'))
    if (koVoice) utter.voice = koVoice
    synth.speak(utter)
  } catch { /* 음성 미지원 기기에서는 조용히 넘어간다 */ }
}

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
  } catch {
    return {}
  }
}

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// 퀴즈 10문항: 글자→소리 고르기, 소리 듣고 글자 고르기, (단어 레슨은) 뜻 고르기를 섞는다.
function buildQuiz(lesson, lang) {
  const items = shuffle(lesson.items).slice(0, Math.min(10, lesson.items.length))
  return items.map((item, idx) => {
    const distractors = shuffle(lesson.items.filter((it) => it.char !== item.char)).slice(0, 3)
    const type = lesson.id === 'words' && idx % 3 === 2 ? 'meaning' : (idx % 2 === 0 ? 'sound' : 'listen')
    const labelOf = (it) => {
      if (type === 'meaning') return meaningOf(it, lang)
      if (type === 'listen') return it.char
      return guideOf(it, lang)
    }
    return {
      type,
      item,
      options: shuffle([item, ...distractors]).map((it) => ({ char: it.char, label: labelOf(it) })),
    }
  })
}

export default function HangulCourse({ onBack }) {
  const { lang } = useEnglishHint()
  const [progress, setProgress] = useState(loadProgress)
  const [lessonId, setLessonId] = useState(null)
  const [phase, setPhase] = useState('cards') // cards | quiz | result
  const [quiz, setQuiz] = useState([])
  const [qIndex, setQIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)

  const lesson = useMemo(() => LESSONS.find((l) => l.id === lessonId) || null, [lessonId])
  const doneCount = LESSONS.filter((l) => progress[l.id]?.done).length

  const openLesson = (id) => {
    setLessonId(id)
    setPhase('cards')
    setPicked(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const startQuiz = () => {
    const built = buildQuiz(lesson, lang)
    setQuiz(built)
    setQIndex(0)
    setPicked(null)
    setScore(0)
    setPhase('quiz')
    if (built[0]?.type === 'listen') speak(built[0].item.speak)
  }

  const pickOption = (option) => {
    if (picked) return
    setPicked(option)
    if (option.char === quiz[qIndex].item.char) setScore((s) => s + 1)
  }

  const nextQuestion = () => {
    if (qIndex + 1 >= quiz.length) {
      const finalScore = score
      const next = {
        ...progress,
        [lesson.id]: { done: true, score: finalScore, total: quiz.length, at: new Date().toISOString() },
      }
      setProgress(next)
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { /* 무시 */ }
      setPhase('result')
      return
    }
    const nextIdx = qIndex + 1
    setQIndex(nextIdx)
    setPicked(null)
    if (quiz[nextIdx].type === 'listen') speak(quiz[nextIdx].item.speak)
  }

  if (!lesson) {
    return (
      <main className="hangul-course">
        <button type="button" className="hangul-back" onClick={onBack}>← K-Talk</button>
        <p className="eyebrow">ㄱㄴㄷㄹ · 가나다라</p>
        <h1>{t(UI.courseTitle, lang)}</h1>
        <p className="hangul-course-desc">{t(UI.courseDesc, lang)}</p>
        <p className="hangul-progress-label">
          {t(UI.progress, lang)} {doneCount} / {LESSONS.length}
        </p>
        <div className="hangul-lesson-list">
          {LESSONS.map((l) => {
            const p = progress[l.id]
            return (
              <button type="button" key={l.id} className="hangul-lesson-card" onClick={() => openLesson(l.id)}>
                <span className="hangul-lesson-step">{t(UI.step, lang)} {l.step}</span>
                <strong>{t(l.title, lang)}</strong>
                <small>{t(l.desc, lang)}</small>
                <span className="hangul-lesson-state">
                  {p?.done
                    ? `✓ ${t(UI.done, lang)} · ${p.score}/${p.total} · ${t(UI.again, lang)}`
                    : `${t(UI.start, lang)} →`}
                </span>
              </button>
            )
          })}
        </div>
      </main>
    )
  }

  const question = quiz[qIndex]
  const nextLesson = LESSONS.find((l) => l.step === lesson.step + 1)

  return (
    <main className="hangul-course">
      <button type="button" className="hangul-back" onClick={() => setLessonId(null)}>{t(UI.backToList, lang)}</button>
      <p className="eyebrow">{t(UI.step, lang)} {lesson.step} / {LESSONS.length}</p>
      <h1>{t(lesson.title, lang)}</h1>
      <p className="hangul-course-desc">{t(lesson.desc, lang)}</p>

      {phase === 'cards' && (
        <>
          <p className="hangul-hint">🔊 {t(UI.tapToListen, lang)}</p>
          <div className="hangul-card-grid">
            {lesson.items.map((item) => (
              <button type="button" key={item.char} className="hangul-card" onClick={() => speak(item.speak)}>
                <span className="hangul-card-char">{item.char}</span>
                <span className="hangul-card-sound">{guideOf(item, lang)}</span>
                <span className="hangul-card-example">
                  {item.example} · {meaningOf(item, lang)}
                </span>
                <span className="hangul-card-listen" aria-hidden="true">🔊</span>
              </button>
            ))}
          </div>
          <button type="button" className="primary-cta hangul-quiz-start" onClick={startQuiz}>
            {t(UI.quizStart, lang)}
          </button>
        </>
      )}

      {phase === 'quiz' && question && (
        <div className="hangul-quiz">
          <p className="hangul-quiz-count">{qIndex + 1} / {quiz.length}</p>
          {question.type === 'listen' ? (
            <>
              <p className="hangul-quiz-prompt">{t(UI.quizListen, lang)}</p>
              <button type="button" className="hangul-listen-big" onClick={() => speak(question.item.speak)}>
                🔊
              </button>
              <button type="button" className="hangul-listen-again" onClick={() => speak(question.item.speak)}>
                {t(UI.listenAgain, lang)}
              </button>
            </>
          ) : (
            <>
              <p className="hangul-quiz-prompt">
                {question.type === 'meaning' ? t(UI.quizWhichMeaning, lang) : t(UI.quizWhichSound, lang)}
              </p>
              <button type="button" className="hangul-quiz-char" onClick={() => speak(question.item.speak)}>
                {question.item.char} <span aria-hidden="true">🔊</span>
              </button>
            </>
          )}
          <div className="hangul-quiz-options">
            {question.options.map((option) => {
              const isAnswer = option.char === question.item.char
              const isPicked = picked?.char === option.char
              const stateClass = picked ? (isAnswer ? ' correct' : (isPicked ? ' wrong' : '')) : ''
              return (
                <button
                  type="button"
                  key={option.char}
                  className={`hangul-quiz-option${stateClass}`}
                  onClick={() => pickOption(option)}
                  disabled={!!picked}
                >
                  {option.label}
                </button>
              )
            })}
          </div>
          {picked && (
            <div className="hangul-quiz-feedback">
              <p>
                {picked.char === question.item.char
                  ? t(UI.correct, lang)
                  : `${t(UI.wrong, lang)} ${question.type === 'listen' ? question.item.char : guideOf(question.item, lang)} (${question.item.char})`}
              </p>
              <button type="button" className="primary-cta" onClick={nextQuestion}>{t(UI.next, lang)}</button>
            </div>
          )}
        </div>
      )}

      {phase === 'result' && (
        <div className="hangul-result">
          <p className="hangul-result-icon" aria-hidden="true">🎉</p>
          <h2>{t(UI.result, lang)}</h2>
          <p className="hangul-result-score">{t(UI.score, lang)} {score} / {quiz.length}</p>
          <div className="hangul-result-actions">
            <button type="button" className="secondary-cta" onClick={startQuiz}>{t(UI.retryQuiz, lang)}</button>
            {nextLesson ? (
              <button type="button" className="primary-cta" onClick={() => openLesson(nextLesson.id)}>
                {t(UI.nextLesson, lang)}
              </button>
            ) : (
              <button type="button" className="primary-cta" onClick={() => setLessonId(null)}>
                {t(UI.backToList, lang)}
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
