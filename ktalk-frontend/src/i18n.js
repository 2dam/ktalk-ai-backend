// 보조 안내 언어 사전. 새 언어를 추가하려면 LANGUAGES에 항목을 넣고
// 각 문자열에 같은 언어 코드 키를 추가하면 된다. 번역이 없는 문자열은 영어로 대체된다.
// 번역은 AI 초안이며 원어민 검수 전이다.
export const LANGUAGES = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
  { code: 'vi', label: 'Tiếng Việt' },
  { code: 'id', label: 'Bahasa Indonesia' },
  { code: 'th', label: 'ไทย' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
]

export const STRINGS = {
  login: { en: 'Log in / Sign up', vi: 'Đăng nhập / Đăng ký', id: 'Masuk / Daftar', th: 'เข้าสู่ระบบ / สมัครสมาชิก', zh: '登录 / 注册', ja: 'ログイン / 会員登録' },
  heroTitle: { en: 'Learn Korean your way, through the content you love.', vi: 'Học tiếng Hàn theo cách của bạn, qua nội dung bạn yêu thích.', id: 'Belajar bahasa Korea dengan caramu, lewat konten favoritmu.', th: 'เรียนภาษาเกาหลีในแบบของคุณ ผ่านคอนเทนต์ที่คุณชอบ', zh: '通过你喜欢的内容，用自己的方式学韩语。', ja: '好きなコンテンツで、自分らしく学ぶ韓国語。' },
  heroSub: { en: 'Take a 20-question learner-type test, get matched books and an 8-week plan, then practice real conversation with AI.', vi: 'Làm bài kiểm tra 20 câu để tìm sách và lộ trình 8 tuần phù hợp với bạn, rồi luyện hội thoại thật cùng AI.', id: 'Ikuti tes 20 soal untuk menemukan buku dan rencana 8 minggu yang cocok, lalu berlatih percakapan nyata bersama AI.', th: 'ทำแบบทดสอบ 20 ข้อเพื่อค้นหาหนังสือและแผน 8 สัปดาห์ที่เหมาะกับคุณ แล้วฝึกสนทนาจริงกับ AI', zh: '完成20道题的学习类型诊断，获得适合你的教材和8周计划，再与AI练习真实会话。', ja: '20問の学習タイプ診断で合った教材と8週間カリキュラムを受け取り、AIと実践会話を練習しましょう。' },
  heroCta: { en: 'Start the free learner-type test →', vi: 'Bắt đầu kiểm tra miễn phí →', id: 'Mulai tes gratis →', th: 'เริ่มแบบทดสอบฟรี →', zh: '开始免费学习类型诊断 →', ja: '無料の学習タイプ診断を始める →' },
  heroAi: { en: 'Try AI conversation', vi: 'Thử hội thoại với AI', id: 'Coba percakapan AI', th: 'ลองสนทนากับ AI', zh: '体验AI会话', ja: 'AI会話を体験する' },
  point1: { en: '6 learner types', vi: '6 kiểu người học', id: '6 tipe pembelajar', th: 'ผู้เรียน 6 ประเภท', zh: '6种学习类型', ja: '6つの学習タイプ' },
  point2: { en: 'Personalized TOPIK plan', vi: 'Lộ trình TOPIK cá nhân hóa', id: 'Rencana TOPIK personal', th: 'แผน TOPIK เฉพาะบุคคล', zh: 'TOPIK定制课程', ja: 'TOPIKカスタムカリキュラム' },
  point3: { en: 'AI speaking & pronunciation coach', vi: 'Hội thoại & luyện phát âm cùng AI', id: 'Percakapan & pelatih pelafalan AI', th: 'สนทนาและฝึกออกเสียงกับ AI', zh: 'AI会话·发音教练', ja: 'AI会話・発音コーチ' },
  step1Title: { en: 'Find your learner type', vi: 'Kiểm tra kiểu học của bạn', id: 'Temukan tipe belajarmu', th: 'ค้นหาประเภทการเรียนของคุณ', zh: '我的学习类型诊断', ja: '自分の学習タイプ診断' },
  step1Desc: { en: 'Answer 20 questions about habits, focus and motivation to find your closest type of 6.', vi: 'Trả lời 20 câu hỏi về thói quen, khả năng tập trung và động lực để tìm kiểu học phù hợp nhất trong 6 kiểu.', id: 'Jawab 20 pertanyaan tentang kebiasaan, fokus, dan motivasi untuk menemukan tipe yang paling cocok dari 6 tipe.', th: 'ตอบ 20 คำถามเกี่ยวกับนิสัย สมาธิ และแรงจูงใจ เพื่อค้นหาประเภทที่เหมาะที่สุดจาก 6 ประเภท', zh: '通过20道关于生活习惯、专注力和动机的题目，找出6种类型中最适合你的一种。', ja: '生活習慣・集中力・学習動機に関する20問で、6タイプの中から最も近いタイプを見つけます。' },
  welcomeTitle: { en: '5 minutes a day - real Korean conversation with AI', vi: 'Mỗi ngày 5 phút, hội thoại tiếng Hàn thật cùng AI', id: '5 menit sehari — percakapan bahasa Korea nyata bersama AI', th: 'วันละ 5 นาที สนทนาภาษาเกาหลีจริงกับ AI', zh: '每天5分钟，与AI进行真实韩语会话', ja: '毎日5分、AIと本物の韓国語会話' },
  feat1: { en: 'Practice by chatting with AI in real time', vi: 'Luyện tập bằng cách trò chuyện trực tiếp với AI', id: 'Berlatih dengan mengobrol langsung bersama AI', th: 'ฝึกด้วยการแชทกับ AI แบบเรียลไทม์', zh: '与AI实时对话练习', ja: 'AIとリアルタイムで会話しながら練習' },
  feat2: { en: 'Learning matched to your level', vi: 'Học theo đúng trình độ của bạn', id: 'Belajar sesuai levelmu', th: 'เรียนตามระดับของคุณ', zh: '适合你水平的定制学习', ja: '自分のレベルに合わせた学習' },
  feat3: { en: 'Just 5 minutes a day, stress-free', vi: 'Mỗi ngày chỉ 5 phút, nhẹ nhàng và đều đặn', id: 'Hanya 5 menit sehari, tanpa beban', th: 'แค่วันละ 5 นาที สบาย ๆ อย่างต่อเนื่อง', zh: '每天只需5分钟，轻松坚持', ja: '1日5分、負担なくコツコツと' },
  googleStart: { en: 'Start with your Google account', vi: 'Bắt đầu bằng tài khoản Google', id: 'Mulai dengan akun Google', th: 'เริ่มต้นด้วยบัญชี Google', zh: '使用Google账号开始', ja: 'Googleアカウントで始める' },
  googleDesc: { en: 'Sign up and log in with just your Google account. Your progress is saved to it.', vi: 'Đăng ký và đăng nhập chỉ bằng tài khoản Google. Tiến độ học của bạn cũng được lưu trong tài khoản.', id: 'Daftar dan masuk hanya dengan akun Google. Progres belajarmu juga tersimpan di akun.', th: 'สมัครและเข้าสู่ระบบด้วยบัญชี Google เพียงบัญชีเดียว ความก้าวหน้าการเรียนของคุณจะถูกบันทึกไว้', zh: '只需Google账号即可注册和登录，学习记录也会保存在账号中。', ja: 'Googleアカウントひとつで登録・ログインできます。学習記録もアカウントに保存されます。' },
  googleContinue: { en: 'Continue with Google', vi: 'Tiếp tục với Google', id: 'Lanjutkan dengan Google', th: 'ดำเนินการต่อด้วย Google', zh: '使用Google继续', ja: 'Googleで続ける' },
  free: { en: 'Free', vi: 'Miễn phí', id: 'Gratis', th: 'ฟรี', zh: '免费', ja: '無料' },
  freeDesc: { en: 'All features are free to use', vi: 'Sử dụng mọi tính năng miễn phí', id: 'Semua fitur gratis digunakan', th: 'ใช้ทุกฟีเจอร์ได้ฟรี', zh: '所有功能免费使用', ja: 'すべての機能を無料で利用' },
  assessTitle: { en: 'Learner-type test', vi: 'Kiểm tra kiểu người học', id: 'Tes tipe pembelajar', th: 'แบบทดสอบประเภทผู้เรียน', zh: '学习类型诊断', ja: '学習タイプ診断' },
  assessDesc: { en: 'Find the study strategy that fits you, based on your habits, focus patterns and motivation. (about 5-7 minutes)', vi: 'Dựa trên thói quen sinh hoạt, khả năng tập trung và động lực học tập, hãy tìm chiến lược học phù hợp với bạn. (khoảng 5–7 phút)', id: 'Temukan strategi belajar yang cocok berdasarkan kebiasaan, pola fokus, dan motivasimu. (sekitar 5–7 menit)', th: 'ค้นหากลยุทธ์การเรียนที่เหมาะกับคุณ จากนิสัย รูปแบบสมาธิ และแรงจูงใจ (ประมาณ 5–7 นาที)', zh: '根据生活习惯、专注模式和学习动机，找到适合你的学习策略。（约5~7分钟）', ja: '生活習慣・集中パターン・学習動機をもとに、自分に合った学習戦略を見つけましょう。（約5〜7分）' },
  pronDesc: { en: 'Listen to the target sentence, repeat it and record - AI will score your pronunciation and give tips.', vi: 'Nghe câu mẫu, nói theo rồi ghi âm — AI sẽ chấm điểm phát âm và đưa ra gợi ý cải thiện.', id: 'Dengarkan kalimat target, ulangi dan rekam — AI akan menilai pelafalanmu dan memberi tips.', th: 'ฟังประโยคเป้าหมาย พูดตามแล้วบันทึกเสียง AI จะให้คะแนนการออกเสียงและคำแนะนำ', zh: '听目标句子，跟读并录音，AI会为你的发音打分并给出改进建议。', ja: '目標文を聞いて繰り返し録音すると、AIが発音を採点し改善のコツを教えてくれます。' },
  record: { en: 'Start recording', vi: '🎙️ Bắt đầu ghi âm', id: '🎙️ Mulai merekam', th: '🎙️ เริ่มบันทึกเสียง', zh: '🎙️ 开始录音', ja: '🎙️ 録音開始' },
  topikTitle: { en: 'Choose your TOPIK study', vi: 'Chọn chương trình học TOPIK phù hợp với bạn', id: 'Pilih program belajar TOPIK yang cocok untukmu', th: 'เลือกโปรแกรมเรียน TOPIK ที่เหมาะกับคุณ', zh: '选择适合你的TOPIK学习', ja: '自分に合ったTOPIK学習を選んでください' },
  topikDesc: { en: 'From past exams, mock exams and wrong-answer notes to level courses - start in one place.', vi: 'Từ đề thi thật, đề thi thử, sổ tay câu sai đến khóa học theo cấp độ — bắt đầu tại một nơi duy nhất.', id: 'Dari soal ujian asli, tryout, catatan kesalahan, hingga kursus per level — mulai di satu tempat.', th: 'ตั้งแต่ข้อสอบจริง ข้อสอบจำลอง สมุดบันทึกข้อผิด ไปจนถึงคอร์สตามระดับ เริ่มต้นได้ในที่เดียว', zh: '从真题、模拟考试、错题本到分级课程，一站式开始。', ja: '過去問・模擬試験・間違いノートから級別コースまで、一か所で始められます。' },
  quizTitle: { en: 'Adaptive TOPIK quiz', vi: 'Bài trắc nghiệm TOPIK thích ứng', id: 'Kuis TOPIK adaptif', th: 'แบบทดสอบ TOPIK แบบปรับระดับ', zh: '自适应TOPIK测验', ja: '適応型TOPIKクイズ' },
  quizDesc: { en: 'Difficulty moves up and down automatically as your accuracy builds. Tap a word you do not know to see its meaning.', vi: 'Độ khó tự động tăng giảm theo tỉ lệ trả lời đúng của bạn. Nhấn vào từ chưa biết để xem nghĩa.', id: 'Tingkat kesulitan naik-turun otomatis seiring akurasimu. Ketuk kata yang tidak kamu ketahui untuk melihat artinya.', th: 'ระดับความยากจะปรับขึ้นลงอัตโนมัติตามความถูกต้องของคุณ แตะคำที่ไม่รู้เพื่อดูความหมาย', zh: '随着正确率积累，难度会自动升降。点击不懂的单词即可查看意思。', ja: '正答率に応じて難易度が自動で上下します。知らない単語を押すと意味を確認できます。' },
}
