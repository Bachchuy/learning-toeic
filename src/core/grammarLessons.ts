

import {
  getLessonPracticeExercises,
  type LessonPracticeExercise,
} from "./lessonExercises";
import { enrichGrammarLessonsWithExtraExamples } from "./lessonExtraExamples";

export interface GrammarLessonCheatSheetItem {
  signal: string;
  rule: string;
  example: string;
}

export interface GrammarTrap {
  title: string;
  trapDescription: string;
  correctRule: string;
  badExample: string;
  goodExample: string;
}

export interface WorkedExample {
  questionStem: string;
  options: [string, string, string, string];
  correctIndex: number;
  correctOption: string;
  explanationStepByStep: string[];
}

export interface TenseUsageDetail {
  context: string;
  explanation: string;
  exampleEn: string;
  exampleVi: string;
  contextNote?: string;
}

export interface TenseItem {
  id: string;
  nameVi: string;
  nameEn: string;
  group: "present" | "past" | "future";
  groupVi: string;
  formula: {
    affirmative: string;
    negative: string;
    question: string;
  };
  usages: TenseUsageDetail[];
  signals: string[];
  stativeVerbNote?: string;
  toeicTip: string;
}

export interface SequenceOfTensesRule {
  pattern: string;
  ruleVi: string;
  exampleEn: string;
  exampleVi: string;
  extraExamples?: {
    en: string;
    vi: string;
    highlight?: string;
  }[];
  trapNote?: string;
}

export interface DetailedTopicSection {
  title: string;
  description?: string;
  rules: {
    title: string;
    formula?: string;
    explanation: string;
    examples: {
      en: string;
      vi: string;
      highlight?: string;
    }[];
    signals?: string[];
    tip?: string;
  }[];
}

export interface TenseComparisonTableRow {
  aspect: string;
  tenseA: string;
  tenseB: string;
}

export interface TenseExamplePair {
  context: string;
  exampleA: {
    en: string;
    vi: string;
  };
  exampleB: {
    en: string;
    vi: string;
  };
  insight: string;
}

export interface TenseComparison {
  id: string;
  title: string;
  pair: [string, string];
  murphyUnit: string;
  explanation: string;
  table: TenseComparisonTableRow[];
  examplePairs?: TenseExamplePair[];
  toeicTrap?: string;
}

export interface GrammarLesson {
  tagCode: string;
  category: "verbs" | "clauses" | "words_phrases" | "structures";
  categoryVi: string;
  titleVi: string;
  taglineVi: string;
  estimatedMinutes: number;
  coreRule: {
    definition: string;
    keyFormulas: string[];
    deepInsight: string;
  };
  tensesDetail?: {
    tenses: TenseItem[];
    sequenceRules: SequenceOfTensesRule[];
    tenseComparisons?: TenseComparison[];
  };
  detailedSections?: DetailedTopicSection[];
  cheatSheet: GrammarLessonCheatSheetItem[];
  traps: GrammarTrap[];
  workedExample: WorkedExample;
}

export interface GrammarLessonSummary {
  tagCode: string;
  category: GrammarLesson["category"];
  categoryVi: string;
  titleVi: string;
  taglineVi: string;
  estimatedMinutes: number;
  coreDefinition: string;
  cheatSheetCount: number;
  trapsCount: number;
  microSummary: LessonMicroSummary;
}

const BASE_GRAMMAR_LESSONS: Record<string, GrammarLesson> = {
  "tenses": {
    "tagCode": "tenses",
    "category": "verbs",
    "categoryVi": "Động từ & Thời gian",
    "titleVi": "Thì động từ (Tenses)",
    "taglineVi": "Hệ thống đầy đủ 12 thì chuẩn tiếng Anh, cấu trúc (+ / - / ?), 6 cặp so sánh đối chiếu và quy tắc phối hợp thì",
    "estimatedMinutes": 12,
    "coreRule": {
      "definition": "Trong giáo trình này, 12 mẫu thì được tổ chức theo mốc thời gian và cách nhìn hành động (đơn, tiếp diễn, hoàn thành, hoàn thành tiếp diễn). Mốc tham chiếu, nghĩa của động từ và ngữ cảnh cùng quyết định cách dùng; không phải mỗi từ chỉ thời gian chỉ ứng với một thì.",
      "keyFormulas": [
        "Hiện tại: Diễn tả chân lý tự nhiên, sự thật hiển nhiên, thói quen sinh hoạt hoặc lịch trình cố định.",
        "Quá khứ: Diễn tả sự việc đã hoàn tất dứt điểm trong quá khứ tại mốc thời gian xác định.",
        "Tương lai: Diễn tả dự đoán, lời hứa, kế hoạch hoặc sự kiện sắp diễn ra.",
        "Hoàn thành: Diễn tả hành động diễn ra trước một thời điểm hoặc kéo dài liên tục qua thời gian."
      ],
      "deepInsight": "Xác định mốc tham chiếu, phân biệt thói quen/sự việc, quá trình hoặc quan hệ trước mốc; kiểm tra sự phối hợp với các mệnh đề khác. Từ chỉ thời gian là gợi ý, không phải đáp án tự động."
    },
    "tensesDetail": {
      "tenses": [
        {
          "id": "present_simple",
          "nameVi": "Hiện tại đơn",
          "nameEn": "Present Simple",
          "group": "present",
          "groupVi": "Nhóm Hiện Tại",
          "formula": {
            "affirmative": "S + V(s/es) / be (am/is/are)",
            "negative": "S + do/does + not + V-inf / am/is/are + not",
            "question": "Do/Does + S + V-inf? / Am/Is/Are + S...?"
          },
          "usages": [
            {
              "context": "Chân lý khoa học & sự thật hiển nhiên",
              "explanation": "Dùng để diễn tả các quy luật tự nhiên, sự thật hiển nhiên hoặc thực tế khách quan không đổi theo thời gian.",
              "exampleEn": "Water boils at 100 degrees Celsius and freezes at 0 degrees.",
              "exampleVi": "Nước sôi ở 100 độ C và đóng băng ở 0 độ C."
            },
            {
              "context": "Thói quen sinh hoạt & hành động lặp đi lặp lại",
              "explanation": "Diễn tả nếp sống thường ngày, sở thích hoặc hành động có tính chu kỳ đều đặn.",
              "exampleEn": "Sarah jogs in the central park every morning before having breakfast.",
              "exampleVi": "Sarah chạy bộ ở công viên trung tâm mỗi buổi sáng trước khi ăn sáng."
            },
            {
              "context": "Lịch trình tàu xe, máy bay, thời gian biểu cố định",
              "explanation": "Dù sự kiện diễn ra ở tương lai, nếu theo lịch trình cố định của phương tiện giao thông, rạp phim hay sự kiện công cộng thì vẫn dùng Hiện tại đơn.",
              "exampleEn": "The express train to Chicago departs at 8:30 AM tomorrow.",
              "exampleVi": "Chuyến tàu tốc hành đi Chicago khởi hành lúc 8:30 sáng ngày mai."
            },
            {
              "context": "Trạng thái, nhận thức & cảm xúc ở hiện tại",
              "explanation": "Diễn tả suy nghĩ, cảm nhận, mong muốn hoặc thực tế sẵn có ở thời điểm hiện tại.",
              "exampleEn": "The public library offers free Internet access to all registered members.",
              "exampleVi": "Thư viện công cộng cung cấp truy cập Internet miễn phí cho tất cả các hội viên đã đăng ký."
            }
          ],
          "signals": [
            "always",
            "usually",
            "frequently",
            "regularly",
            "often",
            "sometimes",
            "every day/week/month",
            "once a week"
          ],
          "toeicTip": "Khi thấy câu nói về lịch trình chuyến bay, tàu xe, giờ mở cửa thư viện/bảo tàng hoặc thói quen có trạng từ tần suất (usually, every day), ưu tiên kiểm tra thì Hiện tại đơn trước."
        },
        {
          "id": "present_continuous",
          "nameVi": "Hiện tại tiếp diễn",
          "nameEn": "Present Continuous",
          "group": "present",
          "groupVi": "Nhóm Hiện Tại",
          "formula": {
            "affirmative": "S + am/is/are + V-ing",
            "negative": "S + am/is/are + not + V-ing",
            "question": "Am/Is/Are + S + V-ing?"
          },
          "usages": [
            {
              "context": "Hành động đang diễn ra ngay tại thời điểm nói",
              "explanation": "Nhấn mạnh sự việc đang diễn biến xung quanh hoặc ngay lúc người nói phát biểu.",
              "exampleEn": "The barista is currently preparing fresh coffee for waiting customers.",
              "exampleVi": "Người pha chế hiện đang chuẩn bị cà phê tươi cho những khách hàng đang đợi."
            },
            {
              "context": "Kế hoạch đã được chuẩn bị cụ thể trong tương lai gần",
              "explanation": "Diễn tả lịch hẹn, chuyến đi hoặc kế hoạch đã chốt thời gian và địa điểm rõ ràng.",
              "exampleEn": "We are having dinner with our college friends at an Italian restaurant tonight.",
              "exampleVi": "Tối nay chúng tôi sẽ đi ăn tối với những người bạn đại học tại một nhà hàng Ý."
            },
            {
              "context": "Xu hướng phát triển, sự biến đổi trong xã hội",
              "explanation": "Miêu tả xu hướng mới hoặc sự thay đổi đang diễn ra trong cuộc sống hiện đại.",
              "exampleEn": "More and more consumers are buying groceries through smartphone apps these days.",
              "exampleVi": "Ngày càng có nhiều người tiêu dùng mua hàng tạp hóa qua ứng dụng điện thoại dạo gần đây."
            }
          ],
          "signals": [
            "now",
            "right now",
            "at the moment",
            "currently",
            "at present",
            "these days"
          ],
          "stativeVerbNote": "LƯU Ý CỰC KỲ QUAN TRỌNG: Các động từ chỉ trạng thái, nhận thức, cảm xúc (Stative Verbs) KHÔNG chia ở tiếp diễn: contain, belong to, own, possess, understand, recognize, believe, know, agree, prefer.",
          "toeicTip": "Từ 'currently' (hiện tại) và 'now' là dấu hiệu vàng chỉ hành động đang diễn ra hoặc xu hướng đang phát triển trong đề thi."
        },
        {
          "id": "present_perfect",
          "nameVi": "Hiện tại hoàn thành",
          "nameEn": "Present Perfect",
          "group": "present",
          "groupVi": "Nhóm Hiện Tại",
          "formula": {
            "affirmative": "S + have/has + V3/V-ed",
            "negative": "S + have/has + not + V3/V-ed",
            "question": "Have/Has + S + V3/V-ed?"
          },
          "usages": [
            {
              "context": "Hành động bắt đầu trong quá khứ kéo dài liên tục đến hiện tại",
              "explanation": "Rất thường dùng với 'since' (mốc thời gian bắt đầu) hoặc 'for' (khoảng thời gian tích lũy).",
              "exampleEn": "Emma has lived in this beautiful coastal town for more than eight years.",
              "exampleVi": "Emma đã sống ở thị trấn ven biển xinh đẹp này trong hơn tám năm qua."
            },
            {
              "context": "Trải nghiệm hoặc kinh nghiệm sống (đã từng / chưa từng)",
              "explanation": "Nhấn mạnh vào việc đã trải qua hay chưa, không quan trọng mốc thời gian cụ thể.",
              "exampleEn": "I have visited Japan twice, but I have never climbed Mount Fuji.",
              "exampleVi": "Tôi đã từng đến Nhật Bản hai lần, nhưng tôi chưa bao giờ leo núi Phú Sĩ."
            },
            {
              "context": "Hành động vừa mới diễn ra, kết quả còn lưu lại ở hiện tại",
              "explanation": "Thường đi cùng các phó từ: 'just' (vừa mới), 'already' (đã... rồi), 'recently' (gần đây).",
              "exampleEn": "The delivery courier has just dropped off the package at the front desk.",
              "exampleVi": "Người giao hàng vừa mới gửi kiện hàng tại bàn lễ tân."
            }
          ],
          "signals": [
            "since + mốc",
            "for + khoảng",
            "recently",
            "lately",
            "so far",
            "up to now",
            "already",
            "yet",
            "just",
            "over the past/last..."
          ],
          "toeicTip": "Cụm 'since + mốc' hoặc 'over the past/last + [khoảng thời gian]' LUÔN chia Hiện tại hoàn thành."
        },
        {
          "id": "present_perfect_continuous",
          "nameVi": "Hiện tại hoàn thành tiếp diễn",
          "nameEn": "Present Perfect Continuous",
          "group": "present",
          "groupVi": "Nhóm Hiện Tại",
          "formula": {
            "affirmative": "S + have/has + been + V-ing",
            "negative": "S + have/has + not + been + V-ing",
            "question": "Have/Has + S + been + V-ing?"
          },
          "usages": [
            {
              "context": "Nhấn mạnh tính liên tục không ngắt quãng của một hành động từ quá khứ tới nay",
              "explanation": "Nhấn mạnh vào quá trình nỗ lực, sự kéo dài không ngừng nghỉ của hành động hơn là kết quả.",
              "exampleEn": "Lucas has been practicing the guitar all afternoon for the upcoming school concert.",
              "exampleVi": "Lucas đã liên tục tập đàn ghi-ta suốt cả buổi chiều cho buổi hòa nhạc sắp tới của trường."
            }
          ],
          "signals": [
            "all day",
            "all morning",
            "all afternoon",
            "for hours",
            "since morning"
          ],
          "toeicTip": "Thường đi kèm từ 'all' (all morning/all day/all afternoon) để nhấn mạnh sự kéo dài không gián đoạn của hành động."
        },
        {
          "id": "past_simple",
          "nameVi": "Quá khứ đơn",
          "nameEn": "Past Simple",
          "group": "past",
          "groupVi": "Nhóm Quá Khứ",
          "formula": {
            "affirmative": "S + V2/V-ed / was/were",
            "negative": "S + did + not + V-inf / was/were + not",
            "question": "Did + S + V-inf? / Was/Were + S...?"
          },
          "usages": [
            {
              "context": "Hành động đã xảy ra và chấm dứt hoàn toàn tại thời điểm xác định trong quá khứ",
              "explanation": "Sự việc đã kết thúc hẳn, không còn dính dáng đến hiện tại và bắt buộc có mốc thời gian quá khứ rõ ràng.",
              "exampleEn": "We booked our flight tickets to London two days ago.",
              "exampleVi": "Chúng tôi đã đặt vé máy bay đi Luân Đôn cách đây hai ngày."
            },
            {
              "context": "Chuỗi hành động liên tiếp đã diễn ra trong quá khứ",
              "explanation": "Kể lại một chuỗi việc đã xảy ra nối tiếp nhau theo trình tự thời gian.",
              "exampleEn": "Daniel finished his homework, packed his backpack, and walked to the bus stop.",
              "exampleVi": "Daniel làm xong bài tập về nhà, xếp ba lô rồi đi bộ ra trạm xe buýt."
            }
          ],
          "signals": [
            "yesterday",
            "ago",
            "last week/month/year",
            "in 2022",
            "previously",
            "originally"
          ],
          "toeicTip": "Thấy 'in + năm quá khứ' hoặc 'ago', 'yesterday' thì 100% là Quá khứ đơn, không bao giờ dùng Hiện tại hoàn thành."
        },
        {
          "id": "past_continuous",
          "nameVi": "Quá khứ tiếp diễn",
          "nameEn": "Past Continuous",
          "group": "past",
          "groupVi": "Nhóm Quá Khứ",
          "formula": {
            "affirmative": "S + was/were + V-ing",
            "negative": "S + was/were + not + V-ing",
            "question": "Was/Were + S + V-ing?"
          },
          "usages": [
            {
              "context": "Hành động đang xảy ra tại một thời điểm cụ thể trong quá khứ",
              "explanation": "Có thời điểm chính xác (giờ + ngày trong quá khứ mà sự việc đang diễn biến).",
              "exampleEn": "At 8:00 PM yesterday, our family was watching a comedy film together.",
              "exampleVi": "Lúc 8:00 tối hôm qua, gia đình chúng tôi đang cùng nhau xem một bộ phim hài."
            },
            {
              "context": "Hành động đang diễn ra thì hành động khác cắt ngang",
              "explanation": "Hành động đang diễn ra dùng Quá khứ tiếp diễn (sau While), hành động cắt ngang dùng Quá khứ đơn (sau When).",
              "exampleEn": "While she was walking home from the supermarket, it suddenly started to rain.",
              "exampleVi": "Trong khi cô ấy đang đi bộ từ siêu thị về nhà thì trời đột ngột đổ mưa."
            }
          ],
          "signals": [
            "at this time yesterday",
            "at 8:00 PM last night",
            "while",
            "when"
          ],
          "toeicTip": "Cấu trúc kinh điển: While + was/were V-ing (đang diễn ra), S + V2/V-ed (hành động xen vào)."
        },
        {
          "id": "past_perfect",
          "nameVi": "Quá khứ hoàn thành",
          "nameEn": "Past Perfect",
          "group": "past",
          "groupVi": "Nhóm Quá Khứ",
          "formula": {
            "affirmative": "S + had + V3/V-ed",
            "negative": "S + had + not + V3/V-ed",
            "question": "Had + S + V3/V-ed?"
          },
          "usages": [
            {
              "context": "Hành động xảy ra và kết thúc TRƯỚC một hành động hoặc mốc thời gian khác trong quá khứ",
              "explanation": "So sánh hai hành động trong quá khứ: hành động xảy ra trước chia Quá khứ hoàn thành (had + V3); hành động xảy ra sau chia Quá khứ đơn (V2/V-ed).",
              "exampleEn": "By the time we arrived at the cinema, the movie had already started.",
              "exampleVi": "Trước khi chúng tôi đến rạp chiếu phim, bộ phim đã bắt đầu chiếu rồi."
            }
          ],
          "signals": [
            "by the time + QKĐ",
            "before + QKĐ",
            "after + QKHT",
            "by + mốc quá khứ"
          ],
          "toeicTip": "Công thức vàng: By the time + S + V2/V-ed, S + had + V3/V-ed."
        },
        {
          "id": "past_perfect_continuous",
          "nameVi": "Quá khứ hoàn thành tiếp diễn",
          "nameEn": "Past Perfect Continuous",
          "group": "past",
          "groupVi": "Nhóm Quá Khứ",
          "formula": {
            "affirmative": "S + had been + V-ing",
            "negative": "S + had not (hadn't) been + V-ing",
            "question": "Had + S + been + V-ing?"
          },
          "usages": [
            {
              "context": "Hành động kéo dài liên tục vừa kết thúc trước một thời điểm quá khứ, để lại kết quả trong quá khứ",
              "explanation": "Tình huống kinh điển: Sáng hôm qua thức dậy thấy mặt đất ướt dù trời đã tạnh -> 'It had been raining'. Nhấn mạnh tiến trình hoạt động kéo dài giải thích cho hiện trạng quá khứ.",
              "exampleEn": "Tom was completely exhausted when he got home because he had been working hard all day.",
              "exampleVi": "Tom đã kiệt sức khi về đến nhà vì anh ấy đã làm việc cật lực suốt cả ngày."
            },
            {
              "context": "Hành động đang diễn ra liên tục trước khi một hành động khác xen vào trong quá khứ",
              "explanation": "Nhấn mạnh khoảng thời gian kéo dài của hành động cho tới khi bị ngắt quãng bởi sự việc quá khứ đơn.",
              "exampleEn": "We had been discussing the project budget for over an hour when the general manager finally arrived.",
              "exampleVi": "Chúng tôi đã thảo luận về ngân sách dự án hơn một tiếng đồng hồ thì tổng giám đốc mới tới."
            }
          ],
          "signals": [
            "had been V-ing for ... when + QKĐ",
            "for hours before",
            "all morning until",
            "how long had you been V-ing"
          ],
          "stativeVerbNote": "Động từ chỉ trạng thái (know, have, believe, belong to...) KHÔNG chia ở tiếp diễn, phải lùi về Quá khứ hoàn thành đơn: 'We had known each other for years' (không dùng had been knowing).",
          "toeicTip": "Khi câu giải thích lý do cho một trạng thái quá khứ (was tired, was dirty) hoặc có 'for + khoảng thời gian' trước một hành động quá khứ đơn, hãy cân nhắc Quá khứ hoàn thành tiếp diễn."
        },
        {
          "id": "future_simple",
          "nameVi": "Tương lai đơn",
          "nameEn": "Future Simple",
          "group": "future",
          "groupVi": "Nhóm Tương Lai",
          "formula": {
            "affirmative": "S + will + V-inf",
            "negative": "S + will + not (won't) + V-inf",
            "question": "Will + S + V-inf?"
          },
          "usages": [
            {
              "context": "Quyết định, lời hứa hoặc đề nghị giúp đỡ đưa ra ngay tại thời điểm nói",
              "explanation": "Quyết định tức thì, không có kế hoạch tính toán từ trước; rất hay gặp trong giao tiếp và phản hồi hỗ trợ khách hàng.",
              "exampleEn": "Don't worry about those heavy bags; I will carry them upstairs for you.",
              "exampleVi": "Đừng lo về những chiếc túi nặng đó, tôi sẽ xách chúng lên lầu giúp bạn."
            },
            {
              "context": "Dự đoán tương lai hoặc thông báo sự kiện sắp tới",
              "explanation": "Dùng để dự đoán theo cảm nhận hoặc thông báo thời gian khai trương, lịch biểu sự kiện.",
              "exampleEn": "The newly renovated sports center will open to the community next Monday.",
              "exampleVi": "Trung tâm thể thao mới được tân trang sẽ mở cửa phục vụ người dân vào thứ Hai tới."
            }
          ],
          "signals": [
            "tomorrow",
            "next week/month",
            "soon",
            "shortly",
            "upcoming",
            "in the future"
          ],
          "toeicTip": "Hai trạng từ 'shortly' và 'soon' là bạn đồng hành số 1 của 'will + V-inf'."
        },
        {
          "id": "near_future",
          "nameVi": "Tương lai gần (Be going to)",
          "nameEn": "Near Future (Be going to)",
          "group": "future",
          "groupVi": "Nhóm Tương Lai",
          "formula": {
            "affirmative": "S + am/is/are + going to + V-inf",
            "negative": "S + am/is/are + not + going to + V-inf",
            "question": "Am/Is/Are + S + going to + V-inf?"
          },
          "usages": [
            {
              "context": "Kế hoạch hoặc dự định đã được chuẩn bị và quyết định từ trước",
              "explanation": "Hành động đã được lên kế hoạch, sắp xếp từ trước thời điểm nói.",
              "exampleEn": "We are going to visit our grandparents in the countryside this weekend.",
              "exampleVi": "Chúng tôi dự định sẽ về thăm ông bà ở quê vào cuối tuần này."
            },
            {
              "context": "Dự đoán tương lai có căn cứ hoặc dấu hiệu trực quan ở hiện tại",
              "explanation": "Có hiện tượng quan sát được ngay trước mắt chỉ ra sự việc sắp xảy ra.",
              "exampleEn": "Look at those dark clouds in the sky; it is going to rain very soon.",
              "exampleVi": "Hãy nhìn những đám mây đen kịt trên bầu trời kìa; trời sắp sửa mưa rồi."
            }
          ],
          "signals": [
            "already decided",
            "in advance",
            "evidence in present",
            "look at that"
          ],
          "toeicTip": "Phân biệt với 'will': 'be going to' dùng cho kế hoạch đã có sự chuẩn bị từ trước hoặc dự đoán có bằng chứng cụ thể ngay trước mắt."
        },
        {
          "id": "future_continuous",
          "nameVi": "Tương lai tiếp diễn",
          "nameEn": "Future Continuous",
          "group": "future",
          "groupVi": "Nhóm Tương Lai",
          "formula": {
            "affirmative": "S + will + be + V-ing",
            "negative": "S + will + not + be + V-ing",
            "question": "Will + S + be + V-ing?"
          },
          "usages": [
            {
              "context": "Hành động sẽ đang diễn ra tại một thời điểm cụ thể trong tương lai",
              "explanation": "Có mốc giờ hoặc thời điểm cụ thể trong tương lai mà tại đó hành động đang tiếp diễn.",
              "exampleEn": "At this time tomorrow, they will be relaxing on the sunny beach in Da Nang.",
              "exampleVi": "Vào thời điểm này ngày mai, họ sẽ đang thư giãn trên bãi biển đầy nắng ở Đà Nẵng."
            }
          ],
          "signals": [
            "at this time tomorrow",
            "at this time next week",
            "at + giờ + thời gian tương lai"
          ],
          "toeicTip": "Thấy cụm 'At this time next...' hoặc 'At this time tomorrow' -> chọn ngay 'will be + V-ing'."
        },
        {
          "id": "future_perfect",
          "nameVi": "Tương lai hoàn thành",
          "nameEn": "Future Perfect",
          "group": "future",
          "groupVi": "Nhóm Tương Lai",
          "formula": {
            "affirmative": "S + will + have + V3/V-ed",
            "negative": "S + will + not + have + V3/V-ed",
            "question": "Will + S + have + V3/V-ed?"
          },
          "usages": [
            {
              "context": "Hành động sẽ hoàn tất TRƯỚC một thời điểm hoặc hành động khác trong tương lai",
              "explanation": "ĐIỂM NÓNG PART 5: Luôn đi cùng 'by the time' hoặc 'by + mốc thời gian tương lai'.",
              "exampleEn": "By the end of this semester, students will have completed all their course projects.",
              "exampleVi": "Trước khi kết thúc học kỳ này, các sinh viên sẽ hoàn thành xong tất cả các dự án môn học."
            },
            {
              "context": "Kết hợp với mệnh đề chỉ thời gian ở hiện tại đơn",
              "explanation": "By the time + S + V(hiện tại đơn), S + will have + V3/V-ed.",
              "exampleEn": "By the time your train arrives tomorrow morning, we will have prepared your guest room.",
              "exampleVi": "Trước khi chuyến tàu của bạn đến vào sáng mai, chúng tôi sẽ chuẩn bị xong phòng dành cho bạn."
            }
          ],
          "signals": [
            "by the time + S + V(hiện tại)",
            "by the end of next month",
            "by 2028",
            "by Friday"
          ],
          "toeicTip": "BẤT BIẾN KINH ĐIỂN: By + mốc thời gian tương lai -> Chọn ngay 'will have + V3/V-ed'."
        },
        {
          "id": "future_perfect_continuous",
          "nameVi": "Tương lai hoàn thành tiếp diễn",
          "nameEn": "Future Perfect Continuous",
          "group": "future",
          "groupVi": "Nhóm Tương Lai",
          "formula": {
            "affirmative": "S + will have been + V-ing",
            "negative": "S + will not (won't) have been + V-ing",
            "question": "Will + S + have been + V-ing?"
          },
          "usages": [
            {
              "context": "Nhấn mạnh tính liên tục của một hành động tính tới một mốc thời gian cụ thể trong tương lai",
              "explanation": "Hành động đã bắt đầu (trong quá khứ hoặc hiện tại) và tiếp tục kéo dài không ngừng cho tới mốc thời gian tương lai được đề cập.",
              "exampleEn": "By the end of this year, Mr. Henderson will have been managing the regional sales team for a full decade.",
              "exampleVi": "Tính đến cuối năm nay, ông Henderson sẽ có tròn 10 năm liên tục quản lý đội ngũ kinh doanh khu vực."
            }
          ],
          "signals": [
            "by the end of ... for ...",
            "by next month ... for 5 years",
            "by the time + S + V(hiện tại) ... for"
          ],
          "toeicTip": "Công thức phối hợp thì đỉnh cao: 'By + mốc tương lai + FOR [khoảng thời gian]' -> Nhấn mạnh tiến trình liên tục, chọn 'will have been + V-ing'."
        }
      ],
      "tenseComparisons": [
        {
          "id": "pres_cont_vs_pres_simp",
          "title": "Hiện tại tiếp diễn vs Hiện tại đơn",
          "pair": ["Present Continuous (I am doing)", "Present Simple (I do)"],
          "murphyUnit": "English Grammar in Use — Unit 3 & 4",
          "explanation": "Sự đối lập giữa tính chất TẠM THỜI / ĐANG DIỄN BIẾN (chưa xong) và tính chất LÂU DÀI / SỰ THẬT HIỂN NHIÊN / BẢN CHẤT.",
          "table": [
            {
              "aspect": "Bản chất hành động",
              "tenseA": "Đang diễn ra quanh thời điểm nói, mang tính tạm thời, chưa hoàn tất.",
              "tenseB": "Sự thật hiển nhiên, thói quen thường nhật, mang tính cố định, lâu dài."
            },
            {
              "aspect": "Ví dụ minh họa",
              "tenseA": "The water is boiling. Be careful! (Nước đang sôi sùng sục ngay lúc này)",
              "tenseB": "Water boils at 100 degrees Celsius. (Quy luật vật lý bất biến)"
            },
            {
              "aspect": "Động từ trạng thái (Think, Be)",
              "tenseA": "I'm thinking of quitting my job. (Đang cân nhắc, suy tính)",
              "tenseB": "I think Mary is Canadian. (Tin rằng, quan điểm cá nhân)"
            }
          ],
          "examplePairs": [
            {
              "context": "Nơi ở tạm thời vs Nơi cư trú cố định",
              "exampleA": {
                "en": "I am living with some colleagues until I find an apartment of my own.",
                "vi": "Tôi đang tạm sống cùng vài đồng nghiệp cho đến khi tìm được căn hộ riêng (tạm thời)."
              },
              "exampleB": {
                "en": "My parents live in Da Nang and have been there their entire lives.",
                "vi": "Bố mẹ tôi sống ở Đà Nẵng và đã ở đó cả đời (cố định, lâu dài)."
              },
              "insight": "Dùng tiếp diễn khi hành động chỉ diễn ra trong một giai đoạn hữu hạn quanh hiện tại."
            }
          ],
          "toeicTrap": "Bẫy Stative Verbs: Các động từ nhận thức/sở hữu (belong to, contain, own, know, understand, prefer) KHÔNG BAO GIỜ chia tiếp diễn trong đề thi, dù có từ 'currently' hay 'now'!"
        },
        {
          "id": "pres_perf_vs_past_simp",
          "title": "Hiện tại hoàn thành vs Quá khứ đơn",
          "pair": ["Present Perfect (I have done)", "Past Simple (I did)"],
          "murphyUnit": "English Grammar in Use — Unit 13 & 14",
          "explanation": "Phân biệt cốt lõi: Hiện tại hoàn thành có DÂY LIÊN KẾT VỚI HIỆN TẠI (kết quả còn lưu lại hoặc thời gian chưa kết thúc); Quá khứ đơn chỉ sự việc ĐÃ ĐÓNG LẠI tại mốc quá khứ xác định.",
          "table": [
            {
              "aspect": "Mối liên hệ hiện tại",
              "tenseA": "Có liên hệ hiện tại: Tom has lost his key (bây giờ vẫn chưa có chìa khóa).",
              "tenseB": "Chỉ kể chuyện quá khứ: Tom lost his key yesterday (không rõ giờ đã tìm thấy chưa)."
            },
            {
              "aspect": "Khung thời gian",
              "tenseA": "Khoảng thời gian chưa kết thúc: today, this week, so far, since 2020.",
              "tenseB": "Khoảng thời gian đã kết thúc hẳn: yesterday, last year, 5 days ago, in 2018."
            },
            {
              "aspect": "Chuyển đổi hội thoại",
              "tenseA": "Đưa tin mới: 'Ow! I have burnt myself.' (Vừa bị bỏng)",
              "tenseB": "Đào sâu chi tiết quá khứ: 'How did you do that? - I picked up a hot dish.'"
            }
          ],
          "examplePairs": [
            {
              "context": "Nhân vật lịch sử vs Tác giả còn sống",
              "exampleA": {
                "en": "The modern novelist has written over thirty bestselling business books.",
                "vi": "Nhà văn hiện đại này đã viết hơn 30 cuốn sách kinh doanh bán chạy (vẫn còn sống và có thể viết tiếp)."
              },
              "exampleB": {
                "en": "William Shakespeare wrote more than thirty-seven world-famous plays.",
                "vi": "William Shakespeare đã viết hơn 37 vở kịch nổi tiếng thế giới (đã mất, quá khứ đóng lại)."
              },
              "insight": "Quá khứ đơn dùng cho người đã qua đời hoặc sự kiện đã chấm dứt hoàn toàn trong lịch sử."
            }
          ],
          "toeicTrap": "Khi thấy 'ago', 'yesterday', 'last month', 'in + năm quá khứ' -> 100% chọn Quá khứ đơn, gạch ngay Hiện tại hoàn thành."
        },
        {
          "id": "pres_perf_cont_vs_pres_perf",
          "title": "Hiện tại hoàn thành tiếp diễn vs Hiện tại hoàn thành đơn",
          "pair": ["Present Perfect Continuous (I have been doing)", "Present Perfect (I have done)"],
          "murphyUnit": "English Grammar in Use — Unit 10",
          "explanation": "Hình dung qua tình huống sơn phòng: 'Have been doing' tập trung vào BẢN THÂN TIẾN TRÌNH HOẠT ĐỘNG (chưa chắc đã xong); 'Have done' tập trung vào THÀNH QUẢ / SỰ HOÀN TẤT.",
          "table": [
            {
              "aspect": "Trọng tâm chú ý",
              "tenseA": "Tập trung vào TIẾN TRÌNH HOẠT ĐỘNG (Activity): Áo quần dính sơn, việc làm chưa xong.",
              "tenseB": "Tập trung vào KẾT QUẢ ĐÃ HOÀN TẤT (Result): Căn phòng đã sơn xong từ xanh sang vàng."
            },
            {
              "aspect": "Câu hỏi trả lời",
              "tenseA": "Trả lời cho HOW LONG (Bao lâu): How long have you been reading that report?",
              "tenseB": "Trả lời cho HOW MUCH / HOW MANY (Bao nhiêu): How many pages have you read?"
            }
          ],
          "examplePairs": [
            {
              "context": "Sửa chữa xe đạp",
              "exampleA": {
                "en": "My hands are very greasy because I have been repairing my bicycle.",
                "vi": "Tay tôi dính đầy dầu mỡ vì tôi vừa liên tục sửa xe đạp (nhấn mạnh hoạt động)."
              },
              "exampleB": {
                "en": "My bicycle is running smoothly again because I have repaired it.",
                "vi": "Xe đạp của tôi chạy êm trở lại rồi vì tôi đã sửa xong xuôi (nhấn mạnh kết quả hoàn tất)."
              },
              "insight": "Dùng tiếp diễn khi muốn giải thích cho một hiện trạng/dấu vết thấy rõ ở hiện tại."
            }
          ],
          "toeicTrap": "Nếu câu hỏi có số lượng cụ thể (3 times, 5 reports, 200 pages) -> BẮT BUỘC dùng Hiện tại hoàn thành đơn (have done), không dùng tiếp diễn!"
        },
        {
          "id": "past_cont_vs_past_simp",
          "title": "Quá khứ tiếp diễn vs Quá khứ đơn",
          "pair": ["Past Continuous (I was doing)", "Past Simple (I did)"],
          "murphyUnit": "English Grammar in Use — Unit 6",
          "explanation": "Phân biệt giữa hành động ĐANG DỞ DANG tại một thời điểm quá khứ và hành động ĐÃ TRỌN VẸN từ đầu đến cuối.",
          "table": [
            {
              "aspect": "Tiến trình",
              "tenseA": "Đang ở giữa chừng một hành động (chưa kết thúc lúc đó): was/were V-ing.",
              "tenseB": "Hành động đã hoàn thành trọn vẹn từ đầu đến cuối: V2/V-ed."
            },
            {
              "aspect": "Hai câu đối chiếu",
              "tenseA": "When Karen arrived, we were having dinner. (Karen tới khi chúng tôi đang ăn dở bữa tối)",
              "tenseB": "When Karen arrived, we had dinner. (Karen tới xong xuôi rồi chúng tôi mới bắt đầu ăn tối)"
            }
          ],
          "examplePairs": [
            {
              "context": "Sự việc chen ngang",
              "exampleA": {
                "en": "Mr. Henderson was reviewing the quarterly budget when the fire alarm suddenly sounded.",
                "vi": "Ông Henderson đang xem lại ngân sách quý thì chuông báo cháy đột ngột vang lên (đang làm thì bị cắt ngang)."
              },
              "exampleB": {
                "en": "Mr. Henderson reviewed the budget, signed the contract, and left the office.",
                "vi": "Ông Henderson duyệt xong ngân sách, ký hợp đồng rồi rời văn phòng (chuỗi hành động nối tiếp)."
              },
              "insight": "While + was/were V-ing (hành động nền đang chạy); When + V2/V-ed (hành động xen ngang)."
            }
          ],
          "toeicTrap": "Phân biệt thứ tự thời gian: Khi 2 mệnh đề nối bằng 'when', nếu cả 2 đều là Quá khứ đơn thì hành động sau 'when' xảy ra TRƯỚC, hành động còn lại xảy ra SAU."
        },
        {
          "id": "past_perf_vs_past_perf_cont",
          "title": "Quá khứ hoàn thành đơn vs Quá khứ hoàn thành tiếp diễn",
          "pair": ["Past Perfect (I had done)", "Past Perfect Continuous (I had been doing)"],
          "murphyUnit": "English Grammar in Use — Unit 16",
          "explanation": "Cả hai đều xảy ra trước quá khứ, nhưng 'Had done' nhấn mạnh KẾT QUẢ/SỐ LẦN hoàn thành; 'Had been doing' nhấn mạnh QUÁ TRÌNH LIÊN TỤC kéo dài dẫn đến trạng thái quá khứ.",
          "table": [
            {
              "aspect": "Trọng tâm",
              "tenseA": "Hành động đã kết thúc hẳn trước quá khứ, nhấn mạnh kết quả hoặc kinh nghiệm.",
              "tenseB": "Hành động diễn ra liên tục kéo dài tới tận một thời điểm quá khứ, giải thích cho hiện trạng."
            },
            {
              "aspect": "Ví dụ minh họa",
              "tenseA": "They couldn't enter the facility because they had lost their key cards. (Mất thẻ - kết quả)",
              "tenseB": "Anna was exhausted yesterday evening because she had been playing tennis for hours. (Quá trình)"
            }
          ],
          "examplePairs": [
            {
              "context": "Thời gian công tác trước khi thăng chức",
              "exampleA": {
                "en": "Before her promotion to director, she had completed three high-profile international projects.",
                "vi": "Trước khi được thăng chức giám đốc, cô ấy đã hoàn thành 3 dự án quốc tế lớn (số lần/thành tựu)."
              },
              "exampleB": {
                "en": "Before her promotion to director, she had been working tirelessly for that branch for seven years.",
                "vi": "Trước khi được thăng chức giám đốc, cô ấy đã làm việc không ngừng nghỉ cho chi nhánh đó suốt 7 năm (quá trình liên tục)."
              },
              "insight": "Nhấn mạnh số lượng/số lần -> Past Perfect đơn; Nhấn mạnh thời gian nỗ lực liên tục -> Past Perfect tiếp diễn."
            }
          ],
          "toeicTrap": "Không bao giờ dùng tiếp diễn với động từ trạng thái: 'had known for years' (đúng) vs 'had been knowing' (SAI)."
        },
        {
          "id": "will_vs_be_going_to",
          "title": "Will vs Be going to",
          "pair": ["Will (I will do)", "Be going to (I am going to do)"],
          "murphyUnit": "English Grammar in Use — Unit 20, 21, 23",
          "explanation": "Phân biệt qua 2 góc độ: (1) Quyết định tức thì tại lúc nói (Will) vs Kế hoạch đã chốt trước (Going to); (2) Dự đoán theo quan điểm cá nhân (Will) vs Dự đoán có bằng chứng hiện tại (Going to).",
          "table": [
            {
              "aspect": "Thời điểm quyết định",
              "tenseA": "Quyết định NGAY TẠI THỜI ĐIỂM NÓI (vừa nảy ra ý định, lời hứa, lời đề nghị giúp).",
              "tenseB": "Quyết định TỪ TRƯỚC THỜI ĐIỂM NÓI (đã có kế hoạch, chuẩn bị trước)."
            },
            {
              "aspect": "Cơ sở dự đoán",
              "tenseA": "Dự đoán dựa trên SUY NGHĨ, NIỀM TIN (I think, I'm sure, probably).",
              "tenseB": "Dự đoán dựa trên BẰNG CHỨNG THỰC TẾ TRƯỚC MẮT (Look at those dark clouds -> It's going to rain)."
            }
          ],
          "examplePairs": [
            {
              "context": "Hội thoại tình huống: Gary gọi điện",
              "exampleA": {
                "en": "Gary has been trying to contact you. – Really? OK, I'll call him right now.",
                "vi": "Gary đang tìm cậu đấy. – Thật à? Được rồi, tớ sẽ gọi cho anh ấy ngay (quyết định tức thì)."
              },
              "exampleB": {
                "en": "Gary has been trying to contact you. – Yes, I know. I am going to call him this evening.",
                "vi": "Gary đang tìm cậu đấy. – Ừ, tớ biết rồi. Tớ định tối nay sẽ gọi cho anh ấy (đã có kế hoạch trước)."
              },
              "insight": "Ý định tức thì dùng Will; dự định đã lên lịch trước dùng Be going to."
            }
          ],
          "toeicTrap": "Trong đề thi TOEIC, 'will' rất hay đi kèm các trạng từ chỉ lời hứa hoặc dự đoán: 'shortly', 'soon', 'probably', 'promptly'."
        }
      ],
      "sequenceRules": [
        {
          "pattern": "Mệnh đề trạng ngữ chỉ thời gian (When, As soon as, Once, Before, After)",
          "ruleVi": "Mệnh đề phụ chỉ thời gian KHÔNG DÙNG WILL, bắt buộc chia Hiện tại đơn; Mệnh đề chính dùng Tương lai đơn.",
          "exampleEn": "As soon as you confirm your reservation, we will send you the flight tickets.",
          "exampleVi": "Ngay khi bạn xác nhận đặt chỗ, chúng tôi sẽ gửi vé máy bay cho bạn.",
          "trapNote": "ETS rất hay cho phương án bẫy 'will confirm' trong mệnh đề sau As soon as / Once / When."
        },
        {
          "pattern": "By the time + Hiện tại đơn  →  Tương lai hoàn thành",
          "ruleVi": "By the time + S + V(hiện tại đơn), S + will have + V3/V-ed.",
          "exampleEn": "By the time the music concert starts, the venue staff will have arranged all the seats.",
          "exampleVi": "Trước khi buổi hòa nhạc bắt đầu, nhân viên khán phòng sẽ hoàn tất việc sắp xếp toàn bộ chỗ ngồi."
        },
        {
          "pattern": "By the time + Quá khứ đơn  →  Quá khứ hoàn thành",
          "ruleVi": "By the time + S + V2/V-ed, S + had + V3/V-ed.",
          "exampleEn": "By the time the doctor arrived, the nurse had already checked the patient's temperature.",
          "exampleVi": "Trước khi bác sĩ đến, y tá đã kịp kiểm tra xong nhiệt độ của bệnh nhân."
        },
        {
          "pattern": "Hiện tại hoàn thành  +  SINCE  +  Quá khứ đơn",
          "ruleVi": "S + have/has + V3/V-ed + since + S + V2/V-ed (hoặc mốc thời gian quá khứ).",
          "exampleEn": "David has played the acoustic guitar since he was in high school.",
          "exampleVi": "David đã chơi đàn ghi-ta thùng kể từ khi anh ấy còn học trung học."
        },
        {
          "pattern": "While  +  Quá khứ tiếp diễn,  Quá khứ đơn",
          "ruleVi": "While + S + was/were + V-ing (hành động ��ang diễn ra), S + V2/V-ed (hành động xen vào).",
          "exampleEn": "While Laura was reading a novel in the garden, her phone suddenly rang.",
          "exampleVi": "Trong khi Laura đang đọc tiểu thuyết ngoài vườn thì điện thoại của cô ấy đột ngột reo."
        },
        {
          "pattern": "Used to + V-inf  VS  Be/Get used to + V-ing",
          "ruleVi": "'used to + V-inf' chỉ thói quen trong quá khứ đã chấm dứt; 'be/get used to + V-ing/Noun' chỉ việc đã quen hoặc dần quen với điều gì ở hiện tại.",
          "exampleEn": "He used to commute by train, but now he is used to driving to the office every morning.",
          "exampleVi": "Anh ấy từng đi làm bằng tàu hỏa (thói quen quá khứ), nhưng giờ anh ấy đã quen với việc tự lái xe đến công ty mỗi sáng.",
          "trapNote": "Sau 'used to' là V nguyên mẫu; nhưng sau 'be used to' hoặc 'get used to' thì BẮT BUỘC là V-ing hoặc Danh từ."
        }
      ]
    },
    "cheatSheet": [
      {
        "signal": "since + mốc / for + khoảng / recently / so far",
        "rule": "Chia Hiện tại hoàn thành (have/has + V3/V-ed)",
        "example": "Emma has lived in this coastal town for eight years."
      },
      {
        "signal": "yesterday / ago / last week / in 2023",
        "rule": "Chia Quá khứ đơn (V-ed / V2)",
        "example": "We booked our flight tickets to London two days ago."
      },
      {
        "signal": "next week / upcoming / soon / shortly",
        "rule": "Chia Tương lai đơn (will + V-inf)",
        "example": "The new community center will open to visitors tomorrow morning."
      },
      {
        "signal": "currently / right now / at present",
        "rule": "Chia Hiện tại tiếp diễn (am/is/are + V-ing)",
        "example": "The barista is currently preparing fresh beverages."
      },
      {
        "signal": "by the end of next month / by next year",
        "rule": "Chia Tương lai hoàn thành (will have + V3/V-ed)",
        "example": "By next Friday, the repair crew will have finished the road renovations."
      },
      {
        "signal": "by the time + S + V2/V-ed",
        "rule": "Chia Quá khứ hoàn thành (had + V3/V-ed)",
        "example": "By the time the guests arrived, we had set up the dinner table."
      },
      {
        "signal": "be/get used to + _______",
        "rule": "Chia V-ING hoặc Danh từ (đã quen với việc gì)",
        "example": "Our support agents are used to handling urgent technical queries promptly."
      }
    ],
    "traps": [
      {
        "title": "Bẫy mệnh đề trạng ngữ chỉ thời gian (When / As soon as / Once / Before / After)",
        "trapDescription": "ETS thường đặt chỗ trống trong mệnh đề phụ bắt đầu bằng When/As soon as/Once đi cùng một hành động tương lai ở mệnh đề chính. Học viên hay chọn 'will + V' theo quán tính.",
        "correctRule": "Trong mệnh đề thời gian/điều kiện chỉ tương lai thông thường, dùng hiện tại đơn hoặc hiện tại hoàn thành thay cho will chỉ tương lai; will có thể xuất hiện khi mang nghĩa khác như sự sẵn lòng.",
        "badExample": "As soon as Mr. Gomez will arrive, the movie will begin. (SAI)",
        "goodExample": "As soon as Mr. Gomez arrives, the movie will begin. (ĐÚNG)"
      },
      {
        "title": "Bẫy từ 'since' - Mệnh đề đi sau vs Mệnh đề chính",
        "trapDescription": "Mệnh đề sau 'since' chia quá khứ đơn, nhưng mệnh đề chính phải chia hiện tại hoàn thành. Thí sinh hay chia đảo ngược hai vế.",
        "correctRule": "S + have/has + V3/V-ed + SINCE + S + V2/V-ed (mốc bắt đầu).",
        "badExample": "Since he has moved to this city, he made many friends. (SAI)",
        "goodExample": "He has made many friends since he moved to this city. (ĐÚNG)"
      },
      {
        "title": "Bẫy 'over the past/last + thời gian' tưởng là quá khứ đơn",
        "trapDescription": "Thấy từ 'past' hoặc 'last' liền vội vàng chọn quá khứ đơn (V-ed). Tuy nhiên cụm 'over the past 5 years' có nghĩa là 'xuyên suốt 5 năm qua tính đến nay', hành động vẫn chưa kết thúc.",
        "correctRule": "Các cụm over/in/during the past/last + khoảng thời gian thường gợi ý hiện tại hoàn thành khi khoảng thời gian kéo đến hiện tại; cần kiểm tra mốc tham chiếu và ngữ cảnh.",
        "badExample": "Over the last two years, consumer interest dropped. (SAI)",
        "goodExample": "Over the last two years, consumer interest has increased steadily. (ĐÚNG)"
      },
      {
        "title": "Bẫy 'Used to + V-inf' vs 'Be/Get used to + V-ing'",
        "trapDescription": "Thí sinh hay nhầm lẫn giữa thói quen quá khứ đã chấm dứt (used to + V) và trạng thái đã quen thuộc với việc gì ở hiện tại (be/get used to + V-ing). Đề thi TOEIC thường gài chỗ trống sau 'is used to' để bẫy thí sinh chọn V nguyên mẫu.",
        "correctRule": "S + used to + V-inf (từng làm gì trong quá khứ) VS S + be/get used to + V-ing/Noun (đã quen với việc gì ở hiện tại).",
        "badExample": "Ms. Patel is used to work late during the peak audit season. (SAI)",
        "goodExample": "Ms. Patel is used to working late during the peak audit season. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The airline _______ the updated international flight schedule to passengers by the end of this week.",
      "options": [
        "A. announce",
        "B. will announce",
        "C. announced",
        "D. has been announced"
      ],
      "correctIndex": 1,
      "correctOption": "B. will announce",
      "explanationStepByStep": [
        "Bước 1: Quét nhanh tìm trạng từ thời gian -> Thấy cụm 'by the end of this week' (vào cuối tuần này) -> Chỉ một sự việc sẽ xảy ra trong tương lai.",
        "Bước 2: Loại trừ (C) 'announced' (quá khứ) và (A) 'announce' (chủ ngữ số ít 'The airline' không thể đi với động từ nguyên mẫu số nhiều).",
        "Bước 3: Xem xét thể chủ động / bị động -> Hãng hàng không tự thông báo lịch bay đến hành khách (chủ động), loại (D) thể bị động.",
        "Kết luận: Chọn (B) will announce."
      ]
    }
  },
  "word_form": {
    "tagCode": "word_form",
    "category": "words_phrases",
    "categoryVi": "Từ loại & Vị trí",
    "titleVi": "Từ loại (Word Form)",
    "taglineVi": "Quy tắc xác định vị trí Danh - Động - Tính - Trạng siêu tốc",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Bài từ loại thường yêu cầu xác định chức năng của chỗ trống trong câu rồi chọn dạng từ phù hợp về cấu trúc và nghĩa. Các lựa chọn có thể cùng họ từ, nhưng không phải lúc nào cũng chỉ khác hậu tố.",
      "keyFormulas": [
        "Cụm Danh từ: (a/an/the/tính từ sở hữu) + (Trạng từ) + (Tính từ) + DANH TỪ",
        "Vị trí Tính từ: Be/Linking Verb + TÍNH TỪ hoặc đứng trước bổ nghĩa cho Danh từ",
        "Vị trí Trạng từ: Đứng đầu câu trước dấu phẩy, đứng giữa Trợ động từ và Động từ chính (have + ADV + V3), hoặc đứng sau bổ nghĩa cho động từ thường",
        "Sau Giới từ (in/on/at/with/for...): GIỚI TỪ + V-ing / Danh từ"
      ],
      "deepInsight": "Tìm chủ ngữ và động từ chính; xác định từ cần bổ nghĩa hoặc trung tâm cụm từ. Kiểm tra cả nghĩa, số và cách kết hợp. Sau mạo từ có thể là tính từ hoặc danh từ tùy vị trí danh từ trung tâm."
    },
    "detailedSections": [
      {
        "title": "Vị trí & Cách dùng của Danh từ (Nouns)",
        "description": "Danh từ đóng vai trò làm Chủ ngữ (S), Tân ngữ (O) hoặc Bổ ngữ (C) trong câu.",
        "rules": [
          {
            "title": "Sau Mạo từ (a, an, the) hoặc Từ chỉ số lượng",
            "formula": "a/an/the/many/several + (Adj) + NOUN",
            "explanation": "Trong cụm a/an/the + (tính từ) + danh từ, danh từ là trung tâm. Cụm danh từ cũng có thể làm tân ngữ của động từ như attract customers (thu hút khách hàng).",
            "examples": [
              {
                "en": "The recent expansion has created several job opportunities.",
                "vi": "Sự mở rộng gần đây đã tạo ra nhiều cơ hội việc làm."
              }
            ],
            "signals": [
              "a",
              "an",
              "the",
              "many",
              "several",
              "each",
              "every",
              "all"
            ],
            "tip": "Nếu chỗ trống là trung tâm cụm danh từ sau mạo từ/tính từ, xét danh từ phù hợp; xác định toàn bộ cấu trúc và nghĩa trước khi chọn."
          },
          {
            "title": "Sau Tính từ sở hữu hoặc Sở hữu cách ('s)",
            "formula": "my / your / our / their / his / her / company's + NOUN",
            "explanation": "Tính từ sở hữu (my, her, their…) đứng trước cụm danh từ; giữa chúng và danh từ trung tâm có thể có tính từ. Sở hữu cách (\u0027s) cũng có thể bổ nghĩa cho danh từ, hoặc đứng độc lập khi danh từ đã rõ trong ngữ cảnh.",
            "examples": [
              {
                "en": "The supervisor commended her outstanding performance.",
                "vi": "Người giám sát đã khen ngợi hiệu suất làm việc xuất sắc của cô ấy."
              }
            ],
            "tip": "Sở hữu cách ('s) thường bổ nghĩa cho cụm danh từ; danh từ trung tâm có thể được lược khi đã rõ (This is John's)."
          },
          {
            "title": "Sau Giới từ",
            "formula": "Preposition (in, on, at, for, with, about...) + NOUN / V-ing",
            "explanation": "Trong các mẫu thường gặp, giới từ có thể đi với cụm danh từ, đại từ hoặc cụm V-ing. Nếu dùng động từ làm bổ ngữ trực tiếp cho giới từ, thường chọn dạng V-ing.",
            "examples": [
              {
                "en": "Thank you for your warm hospitality during our visit.",
                "vi": "Cảm ơn sự hiếu khách nồng hậu của bạn trong suốt chuyến thăm của chúng tôi."
              }
            ]
          }
        ]
      },
      {
        "title": "Vị trí & Cách dùng của Tính từ (Adjectives)",
        "description": "Tính từ dùng để miêu tả đặc điểm, tính chất của danh từ hoặc đại từ.",
        "rules": [
          {
            "title": "Đứng trước Danh từ để bổ nghĩa",
            "formula": "Adj + NOUN",
            "explanation": "Tính từ đứng trước danh từ để mô tả đặc điểm của danh từ; ví dụ a great success: great bổ nghĩa cho success.",
            "examples": [
              {
                "en": "We offer comprehensive training for new recruits.",
                "vi": "Chúng tôi cung cấp chương trình đào tạo toàn diện cho nhân viên mới."
              }
            ],
            "tip": "Tính từ thường đứng giữa mạo từ và danh từ; danh từ làm bổ nghĩa (a business plan) cũng có thể đứng ở vị trí này."
          },
          {
            "title": "Đứng sau Động từ nối (Linking Verbs)",
            "formula": "be / remain / stay / seem / appear / become / look + ADJECTIVE",
            "explanation": "Động từ nối kết nối chủ ngữ với tính từ mô tả trạng thái. Ví dụ: remains available, are agreeable. Be (am/is/are) là động từ nối trong mẫu này, không phải trợ động từ.",
            "examples": [
              {
                "en": "The conference room remains available for today's seminar.",
                "vi": "Phòng hội nghị vẫn còn trống cho buổi hội thảo hôm nay."
              }
            ],
            "signals": [
              "remain",
              "stay",
              "seem",
              "appear",
              "become",
              "look"
            ],
            "tip": "Xét chức năng của chỗ trống: The room remains quiet (quiet mô tả room), nhưng remains remarkably quiet cũng đúng (remarkably bổ nghĩa cho quiet)."
          },
          {
            "title": "Cấu trúc: Make / Keep / Find + Tân ngữ + Tính từ",
            "formula": "make / keep / find + Object + ADJECTIVE",
            "explanation": "Giữ cho/làm cho ai/cái gì ở trạng thái như thế nào.",
            "examples": [
              {
                "en": "Please keep all personal identification details confidential.",
                "vi": "Vui lòng giữ bảo mật tất cả các thông tin định danh cá nhân."
              }
            ],
            "tip": "Khi chỗ trống mô tả trạng thái của tân ngữ trong mẫu này, dùng tính từ. Ví dụ keep records secure; không áp dụng máy móc cho mọi cấu trúc sau make, keep hoặc find."
          }
        ]
      },
      {
        "title": "Vị trí & Cách dùng của Trạng từ (Adverbs)",
        "description": "Trạng từ bổ nghĩa cho Động từ, Tính từ hoặc một Trạng từ khác.",
        "rules": [
          {
            "title": "Đứng giữa Trợ động từ và Động từ chính",
            "formula": "have/has + ADV + V3 / be + ADV + V-ing / modal + ADV + V-inf / be + ADV + V3",
            "explanation": "Trạng từ có thể đứng giữa trợ động từ và động từ chính, như has successfully completed. Xác định vai trò của chỗ trống và nghĩa; không coi đây là vị trí độc quyền.",
            "examples": [
              {
                "en": "The software has successfully completed the data migration.",
                "vi": "Phần mềm đã hoàn tất thành công quá trình di chuyển dữ liệu."
              }
            ],
            "tip": "Trong mẫu have + V3, trạng từ như already có thể đứng giữa; xác định cả mẫu động từ và nghĩa."
          },
          {
            "title": "Đứng trước Tính từ hoặc Trạng từ khác để nhấn mạnh",
            "formula": "ADV + Adj / ADV + Adv",
            "explanation": "Trạng từ chỉ mức độ có thể bổ nghĩa cho tính từ (extremely useful) hoặc trạng từ khác (very quickly). Từ được bổ nghĩa vẫn giữ chức năng của nó.",
            "examples": [
              {
                "en": "The head chef has remarkably extensive culinary experience.",
                "vi": "Bếp trưởng có kinh nghiệm ẩm thực phong phú đáng kinh ngạc."
              }
            ]
          },
          {
            "title": "Đứng đầu câu trước dấu phẩy hoặc cuối câu hoàn chỉnh",
            "formula": "ADV, S + V + (O)  hoặc  S + V + (O) + ADV",
            "explanation": "Đầu câu: unfortunately bổ nghĩa cho toàn mệnh đề. Cuối câu: carefully hoặc patiently mô tả cách thực hiện hành động. Tân ngữ (O) có thể không có.",
            "examples": [
              {
                "en": "Unfortunately, the flight was delayed due to heavy fog.",
                "vi": "Thật không may, chuyến bay đã bị hoãn do sương mù dày đặc."
              }
            ],
            "tip": "Đầu câu trước dấu phẩy có thể là trạng từ, cụm giới từ hoặc mệnh đề phụ. Xét vai trò và nghĩa của phần cần điền."
          }
        ]
      },
      {
        "title": "Vị trí & Dấu hiệu nhận diện Động từ (Verbs) và Word Families",
        "description": "Nhận diện động từ trong mệnh đề, phân biệt dạng chia thì và nguyên mẫu, sau đó học các họ từ thường gặp.",
        "rules": [
          {
            "title": "Vị trí chuẩn của Động từ chính (Main Verb)",
            "formula": "S + (ADV) + V + ... / S + modal + V-inf + ...",
            "explanation": "Động từ chính cho biết chủ ngữ làm gì hoặc ở trạng thái nào. Ví dụ: operates (vận hành). Khi có must, can, should hoặc will, động từ chính theo sau giữ nguyên mẫu: must replace (phải thay thế).",
            "examples": [
              {"en":"The machine operates reliably.","vi":"Máy vận hành đáng tin cậy."},
              {"en":"The technician must replace the filter.","vi":"Kỹ thuật viên phải thay bộ lọc."},
              {
                "en": "The executive steering committee unanimously approved the proposed merger.",
                "vi": "Hội đồng điều hành đã nhất trí thông qua đề xuất sáp nhập."
              }
            ],
            "signals": [
              "unanimously",
              "promptly",
              "successfully",
              "recently"
            ],
            "tip": "Tìm chủ ngữ trước, rồi tìm động từ chỉ hành động hoặc trạng thái. Trạng từ có thể xen giữa chủ ngữ và động từ. Trong câu kể thông thường, nếu không có trợ động từ, cần chọn dạng động từ phù hợp với chủ ngữ và thì."
          },
          {
            "title": "Hậu tố Động từ thông dụng (-ize, -en, -ate, -ify)",
            "formula": "-ize / -ise (finalize), -en (widen, strengthen), -ate (participate), -ify (notify, simplify)",
            "explanation": "Các hậu tố -ize/-ise, -en, -ate, -ify thường gặp ở động từ, nhưng không phải dấu hiệu tuyệt đối. Kiểm tra chức năng và nghĩa trong câu.",
            "examples": [
              {
                "en": "The project manager will notify all stakeholders once the inspection is completed.",
                "vi": "Giám đốc dự án sẽ thông báo cho tất cả các bên liên quan sau khi đợt thanh tra hoàn tất."
              },
              {
                "en": "We need to widen our distribution network to reach rural consumers.",
                "vi": "Chúng tôi cần mở rộng mạng lưới phân phối để tiếp cận người tiêu dùng nông thôn."
              },
              {"en":"We will finalize the contract tomorrow.","vi":"Chúng tôi sẽ hoàn tất hợp đồng ngày mai."},
              {"en":"All employees participate in the training.","vi":"Tất cả nhân viên tham gia khóa đào tạo."},
              {"en":"The new system will simplify the process.","vi":"Hệ thống mới sẽ đơn giản hóa quy trình."},
              {"en":"The team will organise the event.","vi":"Nhóm sẽ tổ chức sự kiện."}
            ]
          },
          {
            "title": "Họ từ vựng (Word Families) kinh điển trong đề thi TOEIC",
            "formula": "Verb / Noun / Adjective / Adverb (Word Families)",
            "explanation": "Một họ từ gồm các từ có nghĩa liên quan nhưng dùng ở những vị trí khác nhau. Khi làm TOEIC, hãy xác định chỗ trống cần động từ, danh từ, tính từ hay trạng từ; sau đó chọn từ có nghĩa phù hợp. Không cần biến đổi các từ theo một thứ tự cố định.",
            "examples": [
              {
                "en": "decide (v) -> decision (n) -> decisive (adj) -> decisively (adv)",
                "vi": "quyết định -> sự quyết định -> mang tính quyết định -> một cách quyết đoán"
              },
              {
                "en": "compete (v) -> competition/competitor (n) -> competitive (adj) -> competitively (adv)",
                "vi": "cạnh tranh -> cuộc cạnh tranh/đối thủ -> có tính cạnh tranh -> một cách cạnh tranh"
              },
              {
                "en": "rely (v) -> reliance (n) -> reliable (adj) -> reliably (adv)",
                "vi": "dựa vào -> sự phụ thuộc/tin cậy -> đáng tin cậy -> một cách đáng tin cậy"
              },
              {"en":"succeed (v) -> success (n) -> successful (adj) -> successfully (adv)","vi":"thành công (động từ) → sự thành công → thành công (tính từ) → một cách thành công"}
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "Đuôi Danh từ phổ biến",
        "rule": "-tion, -sion, -ment, -ance, -ence, -ity, -ness; -er/-or thường chỉ người hoặc vật thực hiện hành động. Kiểm tra cả vị trí và nghĩa.",
        "example": "production, improvement, convenience, reliability, supervisor"
      },
      {
        "signal": "Đuôi Tính từ phổ biến",
        "rule": "-able, -ible, -ive, -al, -ous, -ful, -ic, -ent thường gặp ở tính từ; không phải dấu hiệu tuyệt đối.",
        "example": "profitable, responsive, financial, continuous, successful"
      },
      {
        "signal": "Đuôi Trạng từ",
        "rule": "Nhiều trạng từ thể cách tạo từ tính từ + -ly; không phải mọi từ -ly đều là trạng từ.",
        "example": "efficient + ly = efficiently, prompt + ly = promptly"
      },
      {
        "signal": "Be / Trợ động từ + _______ + V-ed/V-ing",
        "rule": "Trạng từ có thể xen giữa trợ động từ và động từ chính; kiểm tra cấu trúc cụ thể",
        "example": "The system is currently operating at full capacity."
      },
      {
        "signal": "Đuôi Động từ phổ biến",
        "rule": "-ize/-ise, -ate, -en, -ify thường gặp ở động từ. Xác định chức năng trong câu trước khi chọn.",
        "example": "finalize, participate, strengthen, clarify"
      }
    ],
    "traps": [
      {
        "title": "Bẫy Danh từ chỉ Người (-er, -or, -ant) vs Danh từ chỉ Vật (-tion, -ment)",
        "trapDescription": "Hai danh từ cùng họ có thể khác nghĩa: applicant chỉ người xin việc, application chỉ đơn hoặc quá trình nộp đơn. Xét cả nghĩa và khả năng đếm.",
        "correctRule": "Danh từ đếm được số ít thông thường cần từ hạn định như a/an, the, my, each; danh từ số nhiều và không đếm được có quy tắc riêng. Xét nghĩa và khả năng đếm, không chỉ hậu tố.",
        "badExample": "We need to hire an additional application.",
        "goodExample": "We need to hire an additional applicant."
      },
      {
        "title": "Bẫy Đuôi -ly của Tính từ (friendly, costly, timely, orderly)",
        "trapDescription": "Không phải mọi từ có đuôi -ly đều là trạng từ. Friendly, costly, timely, orderly thường là tính từ; cần kiểm tra chức năng trong câu.",
        "correctRule": "Trong cụm 'in a timely manner', 'timely' là tính từ bổ nghĩa cho 'manner'.",
        "badExample": "The report was delivered in a timely efficiently.",
        "goodExample": "The report was delivered in a timely manner."
      },
      {
        "title": "Bẫy một từ có thể là Động từ hoặc Tính từ",
        "trapDescription": "Một số từ có đuôi -ate vừa là động từ vừa là tính từ (e.g., appropriate, separate, duplicate). Cần dựa vào vị trí ngữ pháp trong câu để xác định chức năng.",
        "correctRule": "Trong Please duplicate this key, duplicate là động từ nguyên mẫu của câu mệnh lệnh. Trong a duplicate copy, duplicate là tính từ bổ nghĩa cho copy.",
        "badExample": "Please duplication this key.",
        "goodExample": "Please duplicate this key."
      }
    ],
    "workedExample": {
      "questionStem": "The executive director expressed complete _______ with the proposed expansion plan.",
      "options": [
        "A. satisfy",
        "B. satisfaction",
        "C. satisfactory",
        "D. satisfactorily"
      ],
      "correctIndex": 1,
      "correctOption": "B. satisfaction",
      "explanationStepByStep": [
        "Bước 1: Quan sát trước và sau chỗ trống -> Trước là tính từ 'complete', sau là giới từ 'with'.",
        "Bước 2: Trong cụm complete _______ with the proposed expansion plan, complete mô tả danh từ chỉ cảm xúc hoặc đánh giá. Câu cần danh từ làm trung tâm của tân ngữ sau expressed.",
        "Bước 3: Nhận diện đuôi từ loại: (A) satisfy: động từ; (B) satisfaction: danh từ (đuôi -tion); (C) satisfactory: tính từ (đuôi -ory); (D) satisfactorily: trạng từ (đuôi -ly).",
        "Kết luận: Chọn (B) satisfaction."
      ]
    }
  },
  "subject_verb": {
    "tagCode": "subject_verb",
    "category": "verbs",
    "categoryVi": "Động từ & Thời gian",
    "titleVi": "Hòa hợp Chủ ngữ - Động từ",
    "taglineVi": "Quy tắc triệt tiêu thành phần phụ để tìm đúng chủ ngữ lõi",
    "estimatedMinutes": 9,
    "coreRule": {
      "definition": "Động từ chia thì thường hòa hợp với chủ ngữ về ngôi và số; đặc biệt cần phân biệt ngôi ba số ít với số nhiều ở hiện tại đơn. Một cụm danh từ dài có thể chứa những danh từ không phải trung tâm chủ ngữ.",
      "keyFormulas": [
        "Chủ ngữ số ít / Danh từ không đếm được -> Động từ số ít (V-s/es, is, was, has)",
        "Chủ ngữ số nhiều -> Động từ số nhiều (V-inf, are, were, have)",
        "Quy tắc tách cụm giới từ: S + [preposition + noun] + V -> Động từ chia theo S đầu tiên",
        "Either A or B / Neither A nor B / Not only A but also B -> Động từ chia theo B (chủ ngữ gần nhất)"
      ],
      "deepInsight": "Tìm danh từ trung tâm hoặc cấu trúc làm chủ ngữ; không lấy danh từ gần động từ nhất một cách máy móc. Kiểm tra các cấu trúc đặc biệt như each, a number of, the number of, either...or và danh từ tập hợp."
    },
    "detailedSections": [
      {
        "title": "1. Kỹ thuật triệt tiêu thành phần chèn giữa Chủ ngữ và Động từ",
        "description": "ETS luôn tìm cách làm dài chủ ngữ bằng cách chèn thêm các cụm từ bổ nghĩa.",
        "rules": [
          {
            "title": "Cụm giới từ chèn giữa (Prepositional Phrases)",
            "formula": "S (chính) + [giới từ + N phụ] + VERB",
            "explanation": "Động từ luôn chia theo danh từ đứng trước giới từ đầu tiên. Bỏ qua toàn bộ phần trong ngoặc vuông.",
            "examples": [
              {
                "en": "The shipment of electronic components has arrived at the warehouse.",
                "vi": "Lô hàng linh kiện điện tử đã cập bến nhà kho. (Chủ ngữ là 'The shipment' số ít, không phải 'components')."
              }
            ],
            "signals": [
              "of",
              "in",
              "for",
              "with",
              "from",
              "between",
              "among"
            ],
            "tip": "Gạch chân danh từ đứng trước giới từ đầu tiên để xác định số ít/số nhiều."
          },
          {
            "title": "Mệnh đề quan hệ hoặc Cụm phân từ bổ nghĩa",
            "formula": "S (chính) + [who / which / that / V-ing / V-ed...] + VERB chính",
            "explanation": "Mệnh đề phụ xen vào không làm thay đổi số lượng của chủ ngữ chính.",
            "examples": [
              {
                "en": "The supervisor who oversees the regional sales teams attends every quarterly review.",
                "vi": "Người giám sát quản lý các đội kinh doanh khu vực tham dự mọi buổi đánh giá quý. (Chủ ngữ là 'The supervisor' số ít)."
              }
            ]
          }
        ]
      },
      {
        "title": "2. Quy tắc Đại từ bất định & Cụm từ chỉ lượng",
        "description": "Các chủ ngữ đặc biệt luôn chia số ít hoặc số nhiều cố định.",
        "rules": [
          {
            "title": "Đại từ bất định luôn chia ĐỘNG TỪ SỐ ÍT",
            "formula": "Each / Every / Anyone / Everyone / Somebody / Nobody / Either of / Neither of + V(số ít)",
            "explanation": "Dù dịch nghĩa có thể là 'mọi người' nhưng về mặt ngữ pháp luôn đi với động từ số ít.",
            "examples": [
              {
                "en": "Each of the participants receives a certificate upon completion.",
                "vi": "Mỗi người tham gia đều nhận được giấy chứng nhận sau khi hoàn thành."
              }
            ],
            "signals": [
              "each",
              "every",
              "everyone",
              "anybody",
              "nobody",
              "neither of",
              "either of"
            ],
            "tip": "Thấy 'Each of' hoặc 'Every' là chọn ngay động từ đuôi -s/es hoặc is/was/has."
          },
          {
            "title": "Phân biệt 'A number of' vs 'The number of'",
            "formula": "A number of + N(số nhiều) + V(số nhiều)  vs  The number of + N(số nhiều) + V(số ít)",
            "explanation": "'A number of' mang nghĩa 'Nhiều' (chia số nhiều). 'The number of' mang nghĩa 'Số lượng của...' (chia số ít).",
            "examples": [
              {
                "en": "A number of international investors have visited the factory this week.",
                "vi": "Nhiều nhà đầu tư quốc tế đã đến tham quan nhà máy trong tuần này."
              },
              {
                "en": "The number of registered attendees has reached 500.",
                "vi": "Số lượng người tham dự đã đăng ký đã đạt mốc 500 người."
              }
            ],
            "tip": "Nhớ mẹo: A = nhiều (Plural) -> V số nhiều; The = số lượng (Singular) -> V số ít."
          }
        ]
      },
      {
        "title": "3. Quy tắc Liên từ nối kép & Cụm nối đặc biệt",
        "description": "Chia động từ theo chủ ngữ gần nhất hoặc chủ ngữ đứng trước.",
        "rules": [
          {
            "title": "Either... or, Neither... nor, Not only... but also (Chia theo B gần nhất)",
            "formula": "Either A or B / Neither A nor B / Not only A but also B + VERB (chia theo B)",
            "explanation": "Động từ chia theo danh từ đứng gần nó nhất.",
            "examples": [
              {
                "en": "Neither the director nor his assistants were aware of the regulation change.",
                "vi": "Cả giám đốc lẫn các trợ lý của ông đều không biết về sự thay đổi quy định. (Chia theo 'assistants' số nhiều)."
              }
            ]
          },
          {
            "title": "As well as, Along with, Together with (Chia theo A đầu tiên)",
            "formula": "A + (as well as / together with / along with) + B + VERB (chia theo A)",
            "explanation": "Cụm 'as well as B' chỉ là thành phần phụ chèn thêm, động từ vẫn chia theo A.",
            "examples": [
              {
                "en": "The CEO, along with several department heads, is attending the summit.",
                "vi": "Tổng giám đốc cùng với một số trưởng bộ phận đang tham dự hội nghị thượng đỉnh. (Chia theo 'The CEO' số ít)."
              }
            ],
            "tip": "Gặp as well as / along with, hãy gạch bỏ toàn bộ cụm đó và chia theo chủ ngữ đầu câu."
          }
        ]
      },
      {
        "title": "4. Danh từ Tập hợp (Collective Nouns) & Cấu trúc Chủ ngữ giả",
        "description": "Quy tắc hòa hợp trong ngữ cảnh thông báo và báo cáo doanh nghiệp.",
        "rules": [
          {
            "title": "Danh từ Tập hợp doanh nghiệp (staff, committee, board, management)",
            "formula": "The committee / board / management / staff + V(số ít khi coi là một thể thống nhất)",
            "explanation": "Trong đề thi TOEIC chuẩn ETS, các danh từ tập hợp doanh nghiệp chỉ một tổ chức thống nhất thường đi với động từ số ít.",
            "examples": [
              {
                "en": "The executive committee has decided to postpone the annual conference until October.",
                "vi": "Ủy ban điều hành đã quyết định hoãn hội nghị thường niên cho đến tháng 10."
              }
            ]
          },
          {
            "title": "Chủ ngữ giả: There is vs There are",
            "formula": "There + is/was/has been + N(số ít/không đếm được)  |  There + are/were/have been + N(số nhiều)",
            "explanation": "Động từ theo sau 'There' KHÔNG chia theo 'There' mà chia theo DANH TỪ đứng ngay sau nó.",
            "examples": [
              {
                "en": "There is an urgent need for additional skilled technicians on the assembly line.",
                "vi": "Có một nhu cầu cấp bách về việc bổ sung kỹ thuật viên lành nghề trên dây chuyền lắp ráp."
              },
              {
                "en": "There are several unresolved technical discrepancies in the quarterly financial audit.",
                "vi": "Có một số điểm sai lệch kỹ thuật chưa được giải quyết trong báo cáo kiểm toán tài chính quý."
              }
            ],
            "signals": [
              "There is",
              "There are",
              "There has been",
              "There have been"
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "Each / Every / Anyone / Everyone / Nobody",
        "rule": "LUÔN đi với Động từ số ít",
        "example": "Each of the participants receives a certificate."
      },
      {
        "signal": "A number of + N số nhiều",
        "rule": "Nghĩa là 'Nhiều' -> Chia ĐỘNG TỪ SỐ NHIỀU",
        "example": "A number of clients have voiced their satisfaction."
      },
      {
        "signal": "The number of + N số nhiều",
        "rule": "Nghĩa là 'Số lượng của...' -> Chia ĐỘNG TỪ SỐ ÍT",
        "example": "The number of online orders has doubled this quarter."
      },
      {
        "signal": "Danh từ nối bởi 'along with / together with / as well as'",
        "rule": "Động từ chia theo CHỦ NGỮ THỨ NHẤT (trước cụm nối)",
        "example": "The manager, along with his assistants, is attending the summit."
      }
    ],
    "traps": [
      {
        "title": "Bẫy danh từ nằm trong cụm giới từ che mắt chủ ngữ thật",
        "trapDescription": "Ví dụ: 'The quality of these manufactured components _______ critical.' Thí sinh thấy 'components' có -s liền chọn động từ số nhiều.",
        "correctRule": "'of these manufactured components' chỉ là cụm giới từ phụ bổ nghĩa. Chủ ngữ chính là 'The quality' (số ít, không đếm được) -> Phải chia 'is'.",
        "badExample": "The quality of these components are high. (SAI)",
        "goodExample": "The quality of these components is high. (ĐÚNG)"
      },
      {
        "title": "Bẫy Chủ ngữ giả 'There is' vs 'There are'",
        "trapDescription": "Thí sinh thường lúng túng khi gặp 'There' ở đầu câu và không biết chia động từ số ít hay số nhiều.",
        "correctRule": "Nhìn ngay danh từ đứng SAU động từ Be: Danh từ số ít / không đếm được -> There is/was; Danh từ số nhiều -> There are/were.",
        "badExample": "There is several reasons for the sudden flight cancellation. (SAI: several reasons là số nhiều)",
        "goodExample": "There are several reasons for the sudden flight cancellation. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The list of candidates who passed the preliminary interview _______ posted on the intranet yesterday.",
      "options": [
        "A. were",
        "B. was",
        "C. are",
        "D. have been"
      ],
      "correctIndex": 1,
      "correctOption": "B. was",
      "explanationStepByStep": [
        "Bước 1: Phân tích thành phần câu: 'of candidates' là cụm giới từ, 'who passed...' là mệnh đề quan hệ phụ -> Bỏ qua hai thành phần này.",
        "Bước 2: Tìm chủ ngữ chính -> 'The list' (danh từ số ít đếm được).",
        "Bước 3: Nhìn thời gian: 'yesterday' -> Quá khứ đơn.",
        "Bước 4: Chủ ngữ số ít + thời gian quá khứ -> Dùng 'was'. Loại (A) were, (C) are, (D) have been.",
        "Kết luận: Chọn (B) was."
      ]
    }
  },
  "passive_voice": {
    "tagCode": "passive_voice",
    "category": "verbs",
    "categoryVi": "Động từ & Thời gian",
    "titleVi": "Câu bị động (Passive Voice)",
    "taglineVi": "Phân biệt Thể Chủ động vs Bị động không cần dịch nghĩa",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Câu bị động thường đưa đối tượng chịu tác động lên làm chủ ngữ. Dạng bị động với be dùng be + quá khứ phân từ (V3/V-ed); be thay đổi theo thì và chủ ngữ. Tác nhân có thể được nêu bằng by hoặc lược bỏ.",
      "keyFormulas": [
        "Công thức nền tảng: be + V3/V-ed (is/are/was/were/been/being + V3)",
        "Ngoại động từ chủ động: S + V(chủ động) + TÂN NGỮ (O)",
        "Ngoại động từ bị động: S + be + V3 (KHÔNG có tân ngữ phía sau, hoặc đi kèm by + O)",
        "Thể truyền khiến: Have/Get something + V3/V-ed (nhờ/thuê ai làm việc gì)"
      ],
      "deepInsight": "Trước hết xác định động từ có thể dùng với tân ngữ và chủ ngữ là tác nhân hay đối tượng. Không có tân ngữ không đủ để kết luận bị động: The parcel arrived là chủ động. Một số câu bị động vẫn có tân ngữ: She was offered a job."
    },
    "detailedSections": [
      {
        "title": "1. Bảng công thức Bị động chuẩn 8 thì trong TOEIC",
        "description": "Nguyên tắc bất biến: Mọi câu bị động đều phải có dạng Động từ BE + V3/V-ed.",
        "rules": [
          {
            "title": "Bị động các thì đơn (Hiện tại đơn, Quá khứ đơn, Tương lai đơn)",
            "formula": "am/is/are + V3  |  was/were + V3  |  will be + V3",
            "explanation": "Dạng be + V3 diễn đạt bị động ở các mốc thời gian tương ứng. Chủ ngữ chịu tác động; cụm by + tác nhân cho biết ai thực hiện hành động, nếu cần nêu.",
            "examples": [
              {
                "en": "All invoices are processed electronically by the finance division.",
                "vi": "Tất cả hóa đơn đều được phòng tài chính xử lý điện tử."
              },
              {
                "en": "The confidential contract was signed by both parties yesterday.",
                "vi": "Hợp đồng bảo mật đã được cả hai bên ký kết vào hôm qua."
              }
            ]
          },
          {
            "title": "Bị động các thì hoàn thành & tiếp diễn",
            "formula": "have/has/had + been + V3  |  am/is/are/was/were + being + V3",
            "explanation": "Bị động hoàn thành luôn có 'been', bị động tiếp diễn luôn có 'being'.",
            "examples": [
              {
                "en": "The hotel policy has been revised to provide complimentary breakfast for all guests.",
                "vi": "Chính sách của khách sạn đã được điều chỉnh nhằm phục vụ bữa sáng miễn phí cho mọi khách lưu trú."
              },
              {
                "en": "The auditorium is being prepared for the evening music concert.",
                "vi": "Hội trường hiện đang được chuẩn bị cho buổi hòa nhạc tối nay."
              }
            ],
            "tip": "Thấy 'being' đứng trước V3/V-ed là bị động tiếp diễn (đang được làm)."
          },
          {
            "title": "Bị động với Động từ khuyết thiếu (Modal Verbs)",
            "formula": "modal (can, must, should, may) + be + V3/V-ed",
            "explanation": "Theo sau modal verb luôn là 'be' nguyên mẫu kết hợp với V3.",
            "examples": [
              {
                "en": "Safety helmets must be worn at all times inside the construction site.",
                "vi": "Mũ bảo hộ bắt buộc phải được đội mọi lúc bên trong công trường xây dựng."
              }
            ]
          }
        ]
      },
      {
        "title": "2. Bị động với Động từ 2 Tân ngữ & Thể truyền khiến",
        "description": "Các dạng bị động nâng cao thường xuyên xuất hiện ở các câu 120-130 của Part 5.",
        "rules": [
          {
            "title": "Bị động với Động từ 2 tân ngữ (give, send, offer, provide, grant)",
            "formula": "S(người) + be + V3 + Object(vật)  hoặc  S(vật) + be + V3 + to/for + Object(người)",
            "explanation": "Khi chuyển bị động với chủ ngữ chỉ người, phía sau V3 vẫn có thể còn 1 tân ngữ chỉ vật.",
            "examples": [
              {
                "en": "All team leaders were granted administrative access to the client database.",
                "vi": "Tất cả các trưởng nhóm đã được cấp quyền truy cập quản trị vào cơ sở dữ liệu khách hàng."
              }
            ],
            "tip": "Thấy 'grant, offer, award' thì dù sau chỗ trống có danh từ, vẫn có thể là dạng bị động với chủ ngữ chỉ người."
          },
          {
            "title": "Thể truyền khiến bị động (Causative Form)",
            "formula": "have / get + Something + V3/V-ed",
            "explanation": "Nhờ vả hoặc thuê chuyên gia làm dịch vụ cho mình.",
            "examples": [
              {
                "en": "The manager had the promotional brochures reprinted before the convention.",
                "vi": "Người quản lý đã nhờ in lại các tờ rơi quảng cáo trước hội nghị."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Bị động Khách quan / Bị động Tường thuật & Thể Sai khiến",
        "description": "Dạng bị động đặc thù trong các bản tin kinh tế, báo cáo thị trường và thông báo văn phòng.",
        "rules": [
          {
            "title": "Bị động Khách quan với Mệnh đề That",
            "formula": "It is + said / reported / expected / estimated / believed + THAT + S + V",
            "explanation": "Dùng để truyền đạt thông tin khách quan từ các nguồn báo cáo, chuyên gia mà không cần nêu cụ thể ai nói.",
            "examples": [
              {
                "en": "It is widely anticipated that the central bank will lower interest rates next month.",
                "vi": "Người ta dự đoán rộng rãi rằng ngân hàng trung ương sẽ hạ lãi suất vào tháng tới."
              },
              {
                "en": "It has been reported that company revenue grew by 15% year-over-year.",
                "vi": "Đã có báo cáo rằng doanh thu công ty tăng 15% so với cùng kỳ năm ngoái."
              }
            ]
          },
          {
            "title": "Bị động với Động từ Tường thuật dạng Cá nhân (S + be expected to + V-inf)",
            "formula": "S + is/are/was/were + expected / scheduled / supposed / said + TO + V-inf",
            "explanation": "Chủ ngữ là đối tượng được lên lịch trình hoặc được kỳ vọng sẽ thực hiện hành động.",
            "examples": [
              {
                "en": "Dr. Aris Thorne is scheduled to deliver the keynote address at the technology symposium.",
                "vi": "Tiến sĩ Aris Thorne được lên lịch sẽ đọc bài diễn văn khai mạc tại hội nghị chuyên đề công nghệ."
              },
              {
                "en": "All overseas delegates are expected to arrive at the venue before 9:00 AM.",
                "vi": "Tất cả các đại biểu nước ngoài được kỳ vọng sẽ có mặt tại địa điểm trước 9:00 sáng."
              }
            ],
            "signals": [
              "is scheduled to",
              "is expected to",
              "is supposed to",
              "is rumored to"
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "Sau chỗ trống có Giới từ (by, in, for, at)",
        "rule": "Chọn dạng Bị động (be + V3/V-ed)",
        "example": "The new guidelines were approved by the steering committee."
      },
      {
        "signal": "Sau chỗ trống có Cụm Danh từ (Tân ngữ)",
        "rule": "Chọn dạng Chủ động",
        "example": "The committee approved the new guidelines yesterday."
      },
      {
        "signal": "Các cấu trúc bị động phổ biến trong đề thi",
        "rule": "be scheduled to, be required to, be expected to, be located in",
        "example": "All visitors are required to wear identification badges."
      },
      {
        "signal": "S + be + scheduled / expected / supposed + _______",
        "rule": "Đi với TO + V-inf (được lên lịch / kỳ vọng làm gì)",
        "example": "The keynote speaker is expected to arrive at 10 AM."
      }
    ],
    "traps": [
      {
        "title": "Bẫy nội động từ (Intransitive Verbs) KHÔNG BAO GIỜ có bị động",
        "trapDescription": "Các nội động từ như happen, occur, arrive, rise, exist, remain không bao giờ nhận tân ngữ nên TUYỆT ĐỐI KHÔNG chia bị động. Thí sinh hay chọn 'was occurred' vì dịch nghĩa tiếng Việt thấy hợp.",
        "correctRule": "Nội động từ luôn chia ở thể chủ động.",
        "badExample": "The incident was happened during the night shift. (SAI)",
        "goodExample": "The incident happened during the night shift. (ĐÚNG)"
      },
      {
        "title": "Bẫy Thể truyền khiến: Have someone DO vs Have something DONE",
        "trapDescription": "Khi dùng 'have / get' để nhờ vả hoặc thuê dịch vụ: N��u tân ngữ là NGƯỜI làm thì dùng V nguyên mẫu (have someone do); nếu tân ngữ là VẬT chịu tác động thì dùng V3/V-ed (have something done).",
        "correctRule": "Have + person + V-inf (chủ động)  VS  Have + object + V3/V-ed (bị động).",
        "badExample": "The manager had the technician repaired the photocopier. (SAI vì có người technician làm)",
        "goodExample": "The manager had the technician repair the photocopier. (ĐÚNG) / The manager had the photocopier repaired. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "All warranty requests must be _______ by an authorized technician before processing.",
      "options": [
        "A. verify",
        "B. verified",
        "C. verifying",
        "D. verification"
      ],
      "correctIndex": 1,
      "correctOption": "B. verified",
      "explanationStepByStep": [
        "Bước 1: Nhìn trước chỗ trống có 'must be' -> Cấu trúc động từ khuyết thiếu ở thể bị động: must be + V3/V-ed hoặc tính từ.",
        "Bước 2: Nhìn sau chỗ trống có 'by an authorized technician' -> Dấu hiệu rõ ràng của câu bị động.",
        "Bước 3: Loại (A) động từ nguyên mẫu, (C) V-ing, (D) danh từ.",
        "Kết luận: Chọn (B) verified."
      ]
    }
  },
  "conjunctions_prepositions": {
    "tagCode": "conjunctions_prepositions",
    "category": "structures",
    "categoryVi": "Cấu trúc & Liên kết",
    "titleVi": "Liên từ & Giới từ (Conjunctions & Prepositions)",
    "taglineVi": "Phân biệt Cặp Sinh Đôi: Liên từ nối Mệnh đề vs Giới từ nối Cụm từ",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Trong các cặp thường gặp như because/because of và although/despite, liên từ phụ thuộc giới thiệu mệnh đề còn giới từ đi với cụm danh từ hoặc bổ ngữ thích hợp. Liên từ kết hợp có thể nối từ/cụm từ, và một số cấu trúc có mệnh đề rút gọn.",
      "keyFormulas": [
        "LIÊN TỪ (Conjunction) + Mệnh đề (S + V + O)",
        "GIỚI TỪ (Preposition) + Cụm Danh từ (Noun Phrase) / V-ing",
        "Nhóm 'Mặc dù': Although / Even though / While (+ S + V) VS Despite / In spite of (+ Noun/V-ing)",
        "Nhóm 'Bởi vì': Because / Since / As (+ S + V) VS Because of / Due to / Owing to (+ Noun/V-ing)"
      ],
      "deepInsight": "Kiểm tra cấu trúc theo sau, nghĩa và quan hệ với mệnh đề chính. Because it rained / because of the rain là một cặp đối chiếu; không áp dụng quy tắc có S+V cho mọi từ nối."
    },
    "detailedSections": [
      {
        "title": "1. Bảng đối chiếu Cặp Sinh Đôi theo 4 nhóm nghĩa lớn",
        "description": "Tuyệt đối không dịch nghĩa đơn thuần! Hãy xem vế sau có S+V hay chỉ là Cụm danh từ.",
        "rules": [
          {
            "title": "Nhóm Tương phản ('Mặc dù')",
            "formula": "LIÊN TỪ: Although / Even though / Though (+ S + V)  |  GIỚI TỪ: Despite / In spite of (+ Noun/V-ing)",
            "explanation": "Dù cùng mang nghĩa tương phản nhưng cấu trúc ngữ pháp hoàn toàn trái ngược.",
            "examples": [
              {
                "en": "Although the budget was severely constrained, the campaign succeeded.",
                "vi": "Mặc dù ngân sách bị hạn chế nghiêm ngặt, chiến dịch vẫn thành công. (Sau Although là S+V: 'the budget was...')."
              },
              {
                "en": "Despite severe budget constraints, the marketing campaign succeeded.",
                "vi": "Mặc dù gặp hạn chế ngân sách nghiêm trọng, chiến dịch tiếp thị vẫn thành công. (Sau Despite là Cụm danh từ: 'severe budget constraints')."
              }
            ],
            "tip": "Thấy 'Despite' hoặc 'In spite of' mà có động từ chia thì phía sau là đáp án sai."
          },
          {
            "title": "Nhóm Nguyên nhân ('Bởi vì')",
            "formula": "LIÊN TỪ: Because / Since / As / Now that (+ S + V)  |  GIỚI TỪ: Because of / Due to / Owing to (+ Noun/V-ing)",
            "explanation": "Diễn tả nguyên nhân dẫn tới kết quả ở mệnh đề chính.",
            "examples": [
              {
                "en": "The flight was delayed because severe storms struck the coast.",
                "vi": "Chuyến bay bị hoãn vì bão lớn đổ bộ vào bờ biển. (Có động từ 'struck' -> Chọn liên từ Because)."
              },
              {
                "en": "The flight was delayed due to severe weather conditions.",
                "vi": "Chuyến bay bị hoãn do điều kiện thời tiết xấu. (Chỉ có cụm danh từ -> Chọn giới từ Due to)."
              }
            ]
          },
          {
            "title": "Nhóm Thời gian: While vs During",
            "formula": "While + S + V (hoặc While + V-ing)  |  During + Danh từ chỉ sự kiện / thời kỳ",
            "explanation": "'During' chỉ đi với một danh từ chỉ thời gian hoặc sự kiện (during the meeting, during the summer).",
            "examples": [
              {
                "en": "Please keep your mobile phones silenced during the presentation.",
                "vi": "Vui lòng giữ điện thoại ở chế độ im lặng trong suốt buổi thuyết trình."
              },
              {
                "en": "While the speaker was presenting, audience members took detailed notes.",
                "vi": "Trong khi diễn giả đang thuyết trình, các khán giả đã ghi chép chi tiết."
              }
            ],
            "tip": "CẤM dùng 'During + S + V'. Chỉ có 'While + S + V'."
          }
        ]
      },
      {
        "title": "2. Phân biệt Giới từ Thời gian kinh điển: By vs Until, During vs For",
        "description": "Điểm bẫy ngữ nghĩa cực kỳ tinh vi trong các câu hỏi giao việc, hạn chót và lịch trình.",
        "rules": [
          {
            "title": "By (Hạn chót hoàn tất) vs Until (Duy trì liên tục đến mốc)",
            "formula": "BY + mốc thời gian (hành động hoàn tất trước/tại mốc)  |  UNTIL + mốc (hành động duy trì liên tục tới mốc)",
            "explanation": "BY nhấn mạnh vào thời điểm kết thúc dứt điểm (submit by Friday, finish by 5 PM). UNTIL nhấn mạnh vào trạng thái kéo dài liên tục xuyên suốt (open until 9 PM, wait until Monday).",
            "examples": [
              {
                "en": "All grant proposals must be submitted by Friday at 5:00 PM.",
                "vi": "Tất cả đề xuất tài trợ phải được nộp muộn nhất trước 5:00 chiều thứ Sáu (nộp xong là hết)."
              },
              {
                "en": "The technical support hotline will remain operational until midnight.",
                "vi": "Đường dây nóng hỗ trợ kỹ thuật sẽ tiếp tục hoạt động liên tục cho đến nửa đêm."
              }
            ],
            "signals": [
              "submit by",
              "finish by",
              "complete by",
              "remain open until",
              "stay until",
              "wait until"
            ],
            "tip": "Động từ chỉ một hành động hoàn thành dứt điểm (submit, deliver, complete) -> Chọn BY. Động từ chỉ trạng thái kéo dài (stay, wait, remain, hold) -> Chọn UNTIL."
          },
          {
            "title": "During (Trong suốt sự kiện) vs For (Trong khoảng thời gian)",
            "formula": "During + Noun (sự kiện, kỳ nghỉ, hội nghị)  |  For + Khoảng thời gian đo đếm được (number + days/years)",
            "explanation": "'During' trả lời câu hỏi 'Khi nào?' (when); 'For' trả lời câu hỏi 'Bao lâu?' (how long).",
            "examples": [
              {
                "en": "Dr. Kelly will be out of the office for two consecutive weeks.",
                "vi": "Tiến sĩ Kelly sẽ vắng mặt tại văn phòng trong hai tuần liên tiếp."
              },
              {
                "en": "Several important policy amendments were discussed during the annual summit.",
                "vi": "Một số sửa đổi chính sách quan trọng đã được thảo luận trong suốt hội nghị thượng đỉnh thường niên."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Liên từ Điều kiện & Giả thiết: Unless, Provided that, In case",
        "description": "Nhóm liên từ kiểm tra tư duy logic và tính mạch lạc của câu.",
        "rules": [
          {
            "title": "Unless (= If not: Trừ phi, nếu không)",
            "formula": "Unless + S + V(khẳng định), S + will / can...",
            "explanation": "Vì bản thân 'Unless' đã mang nghĩa phủ định, mệnh đề đi kèm 'Unless' luôn ở thể khẳng định.",
            "examples": [
              {
                "en": "Unless we receive formal authorization by noon, the product shipment will be withheld.",
                "vi": "Trừ phi chúng tôi nhận được ủy quyền chính thức trước buổi trưa, nếu không chuyến hàng sẽ bị giữ lại."
              }
            ]
          },
          {
            "title": "Provided that / Providing that / As long as (Miễn là, chỉ khi)",
            "formula": "Provided that / As long as + S + V, S + will + V-inf",
            "explanation": "Đặt ra điều kiện tiên quyết bắt buộc để hành động ở mệnh đề chính diễn ra.",
            "examples": [
              {
                "en": "Employees may work remotely on Fridays provided that all deadlines have been met.",
                "vi": "Nhân viên có thể làm việc từ xa vào các ngày thứ Sáu miễn là mọi hạn chót đều đã được hoàn thành."
              }
            ]
          },
          {
            "title": "In case (Phòng khi, dự phòng tình huống)",
            "formula": "S + V (hành động chuẩn bị trước) + in case + S + V (sự cố có thể xảy ra)",
            "explanation": "Khác với 'if' (chỉ làm khi sự việc xảy ra), 'in case' diễn tả hành động chuẩn bị trước để phòng ngừa.",
            "examples": [
              {
                "en": "Please keep a printed copy of your boarding pass in case the airport app experiences glitches.",
                "vi": "Vui lòng giữ một bản in thẻ lên máy bay phòng khi ứng dụng sân bay gặp sự cố kỹ thuật."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "Because / Since / As / Now that",
        "rule": "Liên từ chỉ nguyên nhân (+ MỆNH ĐỀ: S + V)",
        "example": "The flight was delayed because severe weather affected the region."
      },
      {
        "signal": "Because of / Due to / Owing to",
        "rule": "Giới từ chỉ nguyên nhân (+ CỤM DANH TỪ)",
        "example": "The flight was delayed due to severe weather conditions."
      },
      {
        "signal": "Although / Even though / Though",
        "rule": "Liên từ chỉ sự tương phản (+ MỆNH ĐỀ: S + V)",
        "example": "Although the budget was limited, the campaign succeeded."
      },
      {
        "signal": "Despite / In spite of",
        "rule": "Giới từ chỉ sự tương phản (+ CỤM DANH TỪ)",
        "example": "Despite the limited budget, the campaign succeeded."
      },
      {
        "signal": "By + mốc  VS  Until + mốc",
        "rule": "By = nộp/hoàn tất trước hạn; Until = duy trì liên tục tới mốc",
        "example": "Submit by Friday (hoàn tất) vs Open until Friday (liên tục)"
      }
    ],
    "traps": [
      {
        "title": "Bẫy danh từ có tính từ hoặc mệnh đề quan hệ rút gọn dài ngoằng đi kèm",
        "trapDescription": "Thí sinh thấy một cụm từ dài có chứa V-ed hoặc V-ing liền tưởng là mệnh đề có S + V nên vội chọn Liên từ (Because/Although).",
        "correctRule": "Phải phân biệt động từ chính chia thì với phân từ bổ nghĩa. Nếu không có động từ chính của câu, đó chỉ là cụm danh từ.",
        "badExample": "Although the heavy rain falling since morning, we went. (SAI vì chỉ có cụm danh từ)",
        "goodExample": "Despite the heavy rain falling since morning, we went. (ĐÚNG)"
      },
      {
        "title": "Bẫy Hạn chót 'By' vs Hành động duy trì 'Until'",
        "trapDescription": "Cả 'by' và 'until' đều có thể dịch nôm na là 'đến...'. Thí sinh hay chọn nhầm khi thấy mốc thời gian ở cuối câu.",
        "correctRule": "Hành động kết thúc dứt điểm (submit, finish, arrive, return) dùng BY. Trạng thái duy trì liên tục (stay, wait, remain, delay) dùng UNTIL.",
        "badExample": "You must submit your monthly expense claims until Friday. (SAI vì nộp là hành động dứt điểm)",
        "goodExample": "You must submit your monthly expense claims by Friday at 5 PM. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "_______ the sudden increase in raw material costs, the manufacturing plant maintained its profit margin.",
      "options": [
        "A. Although",
        "B. Despite",
        "C. Because",
        "D. Even if"
      ],
      "correctIndex": 1,
      "correctOption": "B. Despite",
      "explanationStepByStep": [
        "Bước 1: Phân tích thành phần sau chỗ trống: 'the sudden increase in raw material costs' -> Đây hoàn toàn là một Cụm danh từ (Noun phrase), không có động từ chia thì.",
        "Bước 2: Loại trừ ngay các Liên từ đòi hỏi mệnh đề S+V: (A) Although, (C) Because, (D) Even if.",
        "Bước 3: Chỉ còn (B) Despite là Giới từ phù hợp đi cùng Cụm danh từ, đồng thời mang ý nghĩa tương phản thích hợp với vế sau.",
        "Kết luận: Chọn (B) Despite."
      ]
    }
  },
  "gerund_infinitive": {
    "tagCode": "gerund_infinitive",
    "category": "verbs",
    "categoryVi": "Động từ & Thời gian",
    "titleVi": "Danh động từ & Động từ nguyên mẫu",
    "taglineVi": "Bản chất mục đích vs trải nghiệm & Bảng động từ To-V / V-ing chuẩn quốc tế",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Nhiều động từ nhận bổ ngữ V-ing hoặc to-infinitive. Mẫu phụ thuộc vào động từ chính và ngữ cảnh; một số động từ dùng được cả hai, đôi khi đổi nghĩa. Cũng có các mẫu nguyên mẫu không to và mệnh đề.",
      "keyFormulas": [
        "Chỉ đi với To-V: decide, plan, promise, agree, refuse, offer, intend, attempt, afford",
        "Chỉ đi với V-ing: consider, suggest, avoid, postpone, mind, enjoy, delay, practice",
        "To-V chỉ mục đích: 'in order to / so as to / to + V-inf' (để làm gì)",
        "Giới từ + V-ing: in / on / about / without / after / before / instead of + V-ing"
      ],
      "deepInsight": "Học cả mẫu động từ + bổ ngữ, ví dụ enjoy doing, plan to do. Với stop, remember, try... cần kiểm tra nghĩa của từng cấu trúc; không suy luận chỉ từ ý nghĩa tương lai/quá khứ."
    },
    "detailedSections": [
      {
        "title": "1. Bảng 15 Động từ thông dụng bắt buộc đi với TO-V",
        "description": "Hầu hết các động từ hướng về mục tiêu, kế hoạch hoặc dự định tương lai.",
        "rules": [
          {
            "title": "Nhóm động từ dự định, quyết định, cam kết",
            "formula": "decide / plan / intend / agree / refuse / promise / offer / afford / manage + TO-V",
            "explanation": "Sau các động từ này không bao giờ dùng V-ing.",
            "examples": [
              {
                "en": "The student club decided to organize a charity book drive this weekend.",
                "vi": "Câu lạc bộ sinh viên đã quyết định tổ chức một buổi quyên góp sách từ thiện vào cuối tuần này."
              },
              {
                "en": "The airline offers to compensate passengers affected by flight delays.",
                "vi": "Hãng hàng không đề nghị bồi thường cho hành khách bị ảnh hưởng bởi việc chuyến bay bị hoãn."
              }
            ],
            "tip": "Gặp 'decide, plan, hope, agree, refuse' -> Tìm ngay đáp án có 'To + V-inf'."
          }
        ]
      },
      {
        "title": "2. Bảng 15 Động từ thông dụng bắt buộc đi với V-ING",
        "description": "Nhóm động từ liên quan đến sự cân nhắc, đề xuất, trì hoãn hoặc hoàn thành.",
        "rules": [
          {
            "title": "Nhóm động từ cân nhắc & trì hoãn",
            "formula": "consider / suggest / recommend / postpone / delay / avoid / finish / appreciate / enjoy + V-ING",
            "explanation": "Các động từ này có thể nhận bổ ngữ V-ing, ví dụ enjoy reading. Khác với plan to read đã học: chọn dạng bổ ngữ theo mẫu của động từ chính.",
            "examples": [
              {
                "en": "My family is currently considering traveling to Da Nang for our summer vacation.",
                "vi": "Gia đình tôi hiện đang cân nhắc đi du lịch Đà Nẵng cho kỳ nghỉ hè năm nay."
              },
              {
                "en": "We sincerely appreciate your completing the customer feedback questionnaire.",
                "vi": "Chúng tôi chân thành cảm kích việc bạn hoàn thành bảng câu hỏi phản hồi khách hàng."
              }
            ],
            "signals": [
              "consider",
              "suggest",
              "recommend",
              "postpone",
              "delay",
              "avoid",
              "appreciate"
            ],
            "tip": "Cực kỳ chú ý: 'suggest, recommend, consider' LUÔN đi với V-ing khi đứng làm tân ngữ trực tiếp."
          }
        ]
      },
      {
        "title": "3. Các cụm từ mà 'TO' là GIỚI TỪ (Đi với V-ing, cấm dùng V-inf)",
        "description": "Điểm bẫy kinh điển nhất trong đề thi Part 5.",
        "rules": [
          {
            "title": "Cụm thành ngữ thông dụng với giới từ 'To'",
            "formula": "look forward to / be committed to / be dedicated to / prior to + V-ING / NOUN",
            "explanation": "Chữ 'to' ở đây là giới từ chỉ hướng hoặc cam kết, do đó thành phần theo sau phải là danh từ hoặc danh động từ.",
            "examples": [
              {
                "en": "We look forward to welcoming you to our coastal resort next weekend.",
                "vi": "Chúng tôi rất mong được chào đón bạn đến với khu nghỉ dưỡng ven biển vào cuối tuần tới."
              },
              {
                "en": "Our organization is firmly committed to reducing plastic waste in the community.",
                "vi": "Tổ chức của chúng tôi cam kết mạnh mẽ trong việc giảm thiểu rác thải nhựa trong cộng đồng."
              }
            ],
            "tip": "Sau look forward to hoặc be committed to, to là giới từ; nếu bổ ngữ là động từ, dùng V-ing. Cụm danh từ cũng có thể là bổ ngữ."
          }
        ]
      },
      {
        "title": "4. Động từ đi với cả TO-V và V-ING nhưng KHÁC BIỆT HOÀN TOÀN về nghĩa",
        "description": "Nhóm động từ kiểm tra sự hiểu biết sâu sắc về ngữ cảnh quá khứ vs tương lai.",
        "rules": [
          {
            "title": "Remember & Forget: To-V (bổn phận tương lai) vs V-ing (hồi tưởng quá khứ)",
            "formula": "remember to do (nhớ phải làm gì)  |  remember doing (nhớ là đã từng làm gì)",
            "explanation": "To-V hướng tới hành động cần thực hiện trong tương lai; V-ing hướng về kỷ niệm hoặc sự việc đã hoàn tất trong quá khứ.",
            "examples": [
              {
                "en": "Please remember to submit your receipts to the accounting department before the 25th.",
                "vi": "Xin hãy nhớ phải nộp biên lai cho phòng kế toán trước ngày 25 (bổn phận tương lai -> To-V)."
              },
              {
                "en": "The CEO distinctly remembers signing the initial partnership agreement in Tokyo.",
                "vi": "Tổng giám đốc nhớ rất rõ là đã từng ký thỏa thuận hợp tác ban đầu tại Tokyo (hành động quá khứ -> V-ing)."
              }
            ]
          },
          {
            "title": "Regret: To-V (tiếc phải thông báo tin xấu) vs V-ing (hối tiếc vì điều đã làm)",
            "formula": "regret to inform/say (lấy làm tiếc phải thông báo)  |  regret doing (hối tiếc vì đã làm gì)",
            "explanation": "Rất thường xuất hiện trong thư từ chối tuyển dụng hoặc thông báo hoãn chuyến bay của TOEIC.",
            "examples": [
              {
                "en": "We regret to inform you that your application was not selected for the final round.",
                "vi": "Chúng tôi lấy làm tiếc phải thông báo với bạn rằng hồ sơ ứng tuyển của bạn đã không được chọn vào vòng chung kết."
              },
              {
                "en": "He now regrets investing in that volatile venture without conducting due diligence.",
                "vi": "Giờ đây anh ấy hối tiếc vì đã đầu tư vào dự án rủi ro đó mà không thẩm định kỹ lưỡng."
              }
            ]
          },
          {
            "title": "Stop: To-V (dừng lại ĐỂ làm việc khác) vs V-ing (chấm dứt hẳn hành động)",
            "formula": "stop to do (tạm dừng việc đang làm để làm việc khác)  |  stop doing (dừng hẳn việc đó)",
            "explanation": "'stop to do' mang tính mục đích (in order to do); 'stop doing' mang nghĩa từ bỏ hoặc kết thúc.",
            "examples": [
              {
                "en": "The inspection team stopped to examine the emergency exit on the fourth floor.",
                "vi": "Đoàn thanh tra đã dừng lại để kiểm tra lối thoát hiểm ở tầng bốn."
              },
              {
                "en": "The plant permanently stopped using ozone-depleting refrigerants last year.",
                "vi": "Nhà máy đã vĩnh viễn ngừng sử dụng các chất làm lạnh gây hại tầng ozone từ năm ngoái."
              }
            ]
          },
          {
            "title": "Try: To-V (cố gắng, nỗ lực hết sức) vs V-ing (thử nghiệm một giải pháp)",
            "formula": "try to do (nỗ lực vượt khó khăn)  |  try doing (thử áp dụng một phương pháp)",
            "explanation": "'try to do' nhấn mạnh vào sự nỗ lực; 'try doing' nhấn mạnh vào cuộc thử nghiệm xem có hiệu quả không.",
            "examples": [
              {
                "en": "Engineers tried to restore the mainframe server within two hours.",
                "vi": "Các kỹ sư đã nỗ lực hết sức để khôi phục máy chủ trung tâm trong vòng hai giờ."
              },
              {
                "en": "If the application freezes, try clearing your browser cache.",
                "vi": "Nếu ứng dụng bị đơ, hãy thử xóa bộ nhớ đệm trình duyệt xem sao."
              }
            ]
          }
        ]
      },
      {
        "title": "5. Các Thành ngữ đặc biệt bắt buộc đi kèm V-ING",
        "description": "Các cấu trúc cố định không thể phân tích theo logic thông thường.",
        "rules": [
          {
            "title": "Cụm 'There is no point in' / 'It's no use' / 'It's worth'",
            "formula": "there is no point in / it's no use / it's not worth + V-ING",
            "explanation": "Sau các cụm từ này luôn luôn là danh động từ (V-ing).",
            "examples": [
              {
                "en": "There is no point in disputing the vendor invoice without valid supporting documentation.",
                "vi": "Không có ích gì khi khiếu nại hóa đơn của nhà cung cấp mà không có chứng từ hợp lệ đi kèm."
              },
              {
                "en": "The revised marketing proposal is certainly worth considering at the upcoming board meeting.",
                "vi": "Đề xuất tiếp thị sửa đổi chắc chắn rất đáng để xem xét tại cuộc họp hội đồng quản trị sắp tới."
              }
            ]
          },
          {
            "title": "Cụm 'have difficulty/trouble (in)' & 'spend time/money'",
            "formula": "have difficulty / trouble (in) + V-ING  |  spend time / money + (on) + V-ING",
            "explanation": "Gặp khó khăn khi làm gì hoặc dành thời gian/tiền bạc để làm gì.",
            "examples": [
              {
                "en": "Several overseas clients had difficulty accessing the newly launched customer portal.",
                "vi": "Một số khách hàng nước ngoài đã gặp khó khăn trong việc truy cập cổng thông tin khách hàng mới ra mắt."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "look forward to / be committed to / be used to",
        "rule": "'To' ở đây là GIỚI TỪ -> Đi với V-ING (không phải V-inf)",
        "example": "We look forward to receiving your constructive feedback."
      },
      {
        "signal": "in an effort to / in order to",
        "rule": "Cụm chỉ mục đích -> Đi với ĐỘNG TỪ NGUYÊN MẪU (To-V)",
        "example": "In an effort to reduce overhead costs, energy usage was trimmed."
      },
      {
        "signal": "by / without / upon + V-ing",
        "rule": "Giới từ chỉ cách thức hoặc thời điểm",
        "example": "Upon entering the building, guests must sign in."
      }
    ],
    "traps": [
      {
        "title": "Bẫy từ 'To' là Giới từ chứ không phải To-infinitive",
        "trapDescription": "Thí sinh thấy chữ 'to' là tự động chọn động từ nguyên thể (V-inf). Trong các cụm: 'look forward to', 'committed to', 'prior to', chữ 'to' là giới từ nên bắt buộc đi với V-ing.",
        "correctRule": "Look forward to + V-ing; Prior to + V-ing/Noun.",
        "badExample": "We look forward to meet you. (SAI)",
        "goodExample": "We look forward to meeting you. (ĐÚNG)"
      },
      {
        "title": "Bẫy 'Remember / Regret / Stop' đi với To-V vs V-ing",
        "trapDescription": "Trong thư từ thương mại, 'regret to inform' là cấu trúc cố định để báo tin từ chối. Thí sinh hay nhầm lẫn chọn V-ing.",
        "correctRule": "regret to inform/announce (lấy làm tiếc phải thông báo)  VS  regret doing something (hối hận vì chuyện đã qua).",
        "badExample": "We regret informing you that the position has been filled. (SAI trong thư thông báo trang trọng)",
        "goodExample": "We regret to inform you that the position has been filled. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The board of directors is currently considering _______ the regional branch to Singapore.",
      "options": [
        "A. relocate",
        "B. to relocate",
        "C. relocating",
        "D. relocation"
      ],
      "correctIndex": 2,
      "correctOption": "C. relocating",
      "explanationStepByStep": [
        "Bước 1: Nhìn động từ chính đứng trước chỗ trống: 'considering' (gốc từ: consider - cân nhắc, xem xét).",
        "Bước 2: Quy tắc ngữ pháp: Động từ 'consider' luôn đi với Danh động từ (V-ing) đóng vai trò tân ngữ.",
        "Bước 3: Loại (A) V-inf, (B) To-V. Với (D) danh từ 'relocation', nó không thể nhận tân ngữ 'the regional branch' phía sau nếu không có giới từ 'of'.",
        "Kết luận: Chọn (C) relocating."
      ]
    }
  },
  "participles": {
    "tagCode": "participles",
    "category": "verbs",
    "categoryVi": "Động từ & Thời gian",
    "titleVi": "Phân từ & Rút gọn mệnh đề",
    "taglineVi": "Phân biệt V-ing (chủ động) vs V-ed (bị động) trong 3 bước",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Hiện tại phân từ có dạng -ing; quá khứ phân từ có dạng V3/V-ed. Chúng có thể tạo dạng động từ, bổ nghĩa cho danh từ hoặc tham gia mệnh đề phân từ. Trong nhiều cặp tính từ cảm xúc, -ing chỉ điều gây cảm xúc còn -ed chỉ sự trải nghiệm.",
      "keyFormulas": [
        "Phân từ chủ động: V-ing + Tân ngữ (noun) -> thực hiện hành động",
        "Phân từ bị động: V-ed (không có tân ngữ phía sau) -> chịu tác động của hành động",
        "Rút gọn mệnh đề quan hệ: The man [who is speaking] -> The man speaking; The document [which was signed] -> The document signed",
        "Rút gọn mệnh đề trạng ngữ đầu câu: [V-ing/V-ed]..., S + V + O"
      ],
      "deepInsight": "Xét danh từ được bổ nghĩa và quan hệ tác động hoặc trạng thái, không chỉ nhìn có tân ngữ sau chỗ trống. Ví dụ a broken window, a growing company, an interested employee, an interesting speaker."
    },
    "detailedSections": [
      {
        "title": "1. Tính từ phân từ (Participle Adjectives): V-ing vs V-ed",
        "description": "Cách phân biệt tính từ chỉ tính chất chủ động (-ing) và tính từ chỉ trạng thái bị động (-ed).",
        "rules": [
          {
            "title": "Hiện tại phân từ (V-ing) làm Tính từ",
            "formula": "V-ing + NOUN (Tính chất chủ động, gây ra tác động)",
            "explanation": "Dùng để miêu tả bản chất của sự vật, hiện tượng hoặc xu hướng.",
            "examples": [
              {
                "en": "The survey reported an increasing demand for organic food options.",
                "vi": "Khảo sát báo cáo nhu cầu ngày càng tăng đối với các lựa chọn thực phẩm hữu cơ."
              },
              {
                "en": "Bright Vision is a leading provider of digital photography services.",
                "vi": "Bright Vision là nhà cung cấp hàng đầu về dịch vụ nhiếp ảnh kỹ thuật số."
              }
            ],
            "signals": [
              "increasing",
              "growing",
              "leading",
              "demanding",
              "promising",
              "existing"
            ]
          },
          {
            "title": "Quá khứ phân từ (V-ed) làm Tính từ",
            "formula": "V-ed + NOUN (Trạng thái đã hoàn tất hoặc chịu tác động)",
            "explanation": "V-ed có thể mô tả trạng thái chịu tác động hoặc kết quả. Với cặp tính từ cảm xúc, interesting mô tả điều/người gây hứng thú, còn interested mô tả người cảm thấy hứng thú; excited là người cảm thấy hào hứng.",
            "examples": [
              {
                "en": "Please review the attached document before tomorrow's conference call.",
                "vi": "Vui lòng xem lại tài liệu đính kèm trước cuộc gọi hội nghị ngày mai."
              },
              {
                "en": "We need to hire an experienced project manager for the infrastructure project.",
                "vi": "Chúng tôi cần thuê một giám đốc dự án giàu kinh nghiệm cho dự án hạ tầng."
              }
            ],
            "signals": [
              "attached",
              "enclosed",
              "revised",
              "detailed",
              "approved",
              "experienced",
              "customized"
            ]
          }
        ]
      },
      {
        "title": "2. Rút gọn mệnh đề quan hệ & Mệnh đề trạng ngữ",
        "description": "Kỹ thuật lược bỏ đại từ quan hệ và to-be để câu văn súc tích.",
        "rules": [
          {
            "title": "Rút gọn Mệnh đề quan hệ thành Cụm phân từ",
            "formula": "N + [who/which is + V-ing] -> N + V-ING  |  N + [which is + V-ed] -> N + V-ED",
            "explanation": "Nếu mang nghĩa chủ động thì rút thành V-ing; nếu mang nghĩa bị động thì rút thành V-ed/V3.",
            "examples": [
              {
                "en": "Anyone requesting special travel accommodations should notify HR immediately.",
                "vi": "Bất kỳ ai yêu cầu sắp xếp phương tiện di chuyển đặc biệt nên thông báo cho phòng nhân sự ngay."
              },
              {
                "en": "The revised budget approved by the board will take effect next quarter.",
                "vi": "Ngân sách sửa đổi được hội đồng quản trị phê duyệt sẽ có hiệu lực vào quý tới."
              }
            ]
          },
          {
            "title": "Mệnh đề Phân từ hoàn thành: Having + V3/V-ed",
            "formula": "Having + V3/V-ed + (Object), S + V(quá khứ đơn)",
            "explanation": "Nhấn mạnh hành động thứ nhất đã hoàn tất trọn vẹn TRƯỚC KHI hành động thứ hai trong quá khứ diễn ra.",
            "examples": [
              {
                "en": "Having finalized the comprehensive market audit, the consultants presented their recommendations.",
                "vi": "Sau khi đã hoàn tất xong đợt kiểm toán thị trường toàn diện, các chuyên gia tư vấn đã trình bày các đề xuất của họ."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "_______ + Noun (Danh từ chỉ đối tượng)",
        "rule": "Tính từ phân từ chỉ tính chất chủ động -> V-ing",
        "example": "an increasing number of consumers / leading provider"
      },
      {
        "signal": "Danh từ + _______ + Giới từ (by, in, to)",
        "rule": "Rút gọn mệnh đề quan hệ dạng bị động -> V-ed",
        "example": "The items ordered online will be delivered tomorrow."
      }
    ],
    "traps": [
      {
        "title": "Bẫy phân từ đứng đầu câu (Dangling Participle)",
        "trapDescription": "Khi câu bắt đầu bằng V-ing hoặc V-ed trước dấu phẩy, chủ ngữ sau dấu phẩy phải là người/vật thực hiện hành động đó.",
        "correctRule": "Chủ ngữ của mệnh đề chính quyết định dạng V-ing hay V-ed đứng đầu câu.",
        "badExample": "Walking through the office, the lights were turned off. (SAI vì the lights không thể tự walk)",
        "goodExample": "Walking through the office, the guard turned off the lights. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "Any employee _______ in participating in the leadership training program should contact HR.",
      "options": [
        "A. interest",
        "B. interested",
        "C. interesting",
        "D. interestingly"
      ],
      "correctIndex": 1,
      "correctOption": "B. interested",
      "explanationStepByStep": [
        "Bước 1: Phân tích cấu trúc câu: Động từ chính là 'should contact'. Chỗ trống nằm trong cụm bổ nghĩa cho 'Any employee'.",
        "Bước 2: Cụm cố định chỉ cảm xúc / mối quan tâm của con người: 'be interested in' -> Khi rút gọn mệnh đề quan hệ: 'Any employee [who is] interested in...'.",
        "Bước 3: Loại (C) interesting (chỉ tính chất vật gây ra sự hứng thú), (A) động từ, (D) trạng từ.",
        "Kết luận: Chọn (B) interested."
      ]
    }
  },
  "relative_clauses": {
    "tagCode": "relative_clauses",
    "category": "clauses",
    "categoryVi": "Mệnh đề & Câu phức",
    "titleVi": "Mệnh đề quan hệ (Relative Clauses)",
    "taglineVi": "Phân biệt Who, Whom, Which, That, Whose trong 5 giây",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Mệnh đề quan hệ bổ sung hoặc xác định thông tin về danh từ/cụm danh từ. Chọn who, whom, which, that, whose hoặc trạng từ quan hệ theo vai trò, đối tượng tham chiếu và loại mệnh đề.",
      "keyFormulas": [
        "Chỉ Người làm chủ ngữ: N(người) + WHO + V",
        "Chỉ Người làm tân ngữ: N(người) + WHOM/WHO + S + V",
        "Chỉ Vật: N(vật) + WHICH + V hoặc S + V",
        "Chỉ Sở hữu: N + WHOSE + Noun (không có mạo từ a/the)",
        "Đại từ thay thế chung: THAT (thay cho Who/Which trong mệnh đề xác định, KHÔNG đứng sau dấu phẩy và giới từ)"
      ],
      "deepInsight": "Xác định thành phần thiếu trong mệnh đề quan hệ. Who có thể làm chủ ngữ hoặc tân ngữ; whom là dạng tân ngữ trang trọng. Whose biểu thị sở hữu, có thể dùng cả với vật; that không dùng trong mệnh đề không xác định."
    },
    "detailedSections": [
      {
        "title": "1. Bảng tra cứu Đại từ quan hệ theo Chức năng",
        "description": "Xác định nhanh đại từ quan hệ dựa vào danh từ phía trước và thành phần phía sau.",
        "rules": [
          {
            "title": "Đại từ chỉ người: WHO vs WHOM",
            "formula": "N(người) + WHO + VERB  |  N(người) + WHOM + S + V",
            "explanation": "Who có thể làm chủ ngữ mệnh đề quan hệ; whom làm tân ngữ trong văn phong trang trọng. Mệnh đề quan hệ bổ nghĩa cho danh từ, không thay thế vị ngữ chính. Trong The engineer who designed the system received an award, designed thuộc mệnh đề quan hệ, received thuộc mệnh đề chính.",
            "examples": [
              {
                "en": "The engineer who designed the automated sorting system received an award.",
                "vi": "Kỹ sư người thiết kế hệ thống phân loại tự động đã nhận được giải thưởng."
              },
              {
                "en": "The candidate whom we interviewed this morning has exceptional qualifications.",
                "vi": "Ứng viên mà chúng tôi phỏng vấn sáng nay có trình độ chuyên môn đặc biệt xuất sắc."
              }
            ],
            "tip": "Sau chỗ trống là Động từ -> Chọn WHO; Sau chỗ trống là S+V -> Chọn WHOM."
          },
          {
            "title": "Đại từ sở hữu: WHOSE",
            "formula": "Noun + WHOSE + Noun (không có mạo từ a/an/the)",
            "explanation": "'Whose' thay thế cho sở hữu cách của cả người và vật.",
            "examples": [
              {
                "en": "We signed a contract with a vendor whose prices were highly competitive.",
                "vi": "Chúng tôi đã ký hợp đồng với một nhà cung cấp có mức giá hết sức cạnh tranh."
              }
            ],
            "tip": "Đặc điểm nhận dạng: Hai bên chỗ trống đều là Danh từ, và danh từ phía sau KHÔNG có mạo từ."
          }
        ]
      },
      {
        "title": "2. Hai quy tắc CẤM KỴ tuyệt đối với 'THAT'",
        "description": "Điểm bẫy phổ biến nhất trong đề thi Part 5.",
        "rules": [
          {
            "title": "Không dùng 'THAT' sau dấu phẩy và sau Giới từ",
            "formula": "Dấu phẩy (,) + THAT (SAI!)  |  Giới từ + THAT (SAI!)",
            "explanation": "Sau giới từ chỉ được dùng WHOM (cho người) hoặc WHICH (cho vật). Không bao giờ dùng 'in that' hay 'with that' làm mệnh đề quan hệ.",
            "examples": [
              {
                "en": "The project in which we invested yielded substantial returns.",
                "vi": "Dự án mà chúng tôi đầu tư vào đã mang lại lợi nhuận đáng kể. (Dùng in which, không dùng in that)."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Mệnh đề Quan hệ Không Xác định (Non-defining) & Giới từ trước Đại từ",
        "description": "Hai dạng bài câu hỏi mệnh đề quan hệ phân hóa thí sinh đạt 800+ điểm.",
        "rules": [
          {
            "title": "Mệnh đề Không Xác định (Extra Information Clauses with Commas)",
            "formula": "Danh từ riêng / Danh từ đã xác định, WHO / WHICH + V..., Mệnh đề chính",
            "explanation": "Mệnh đề nằm giữa hai dấu phẩy chỉ bổ sung thêm thông tin phụ. BẮT BUỘC: KHÔNG ĐƯỢC DÙNG 'THAT', KHÔNG ĐƯỢC LƯỢC BỎ đại từ quan hệ.",
            "examples": [
              {
                "en": "Mr. Kenneth Tanaka, who recently joined our advisory board, will preside over the ceremony.",
                "vi": "Ông Kenneth Tanaka, người vừa mới gia nhập ban cố vấn của chúng tôi gần đây, sẽ chủ trì buổi lễ."
              }
            ]
          },
          {
            "title": "Giới từ đi trước Đại từ Quan hệ (Preposition + Whom / Which)",
            "formula": "Giới từ (in, to, with, for, about) + WHOM (cho người) / WHICH (cho vật)",
            "explanation": "Giới từ có thể đảo lên trước đại từ quan hệ để câu văn mang tính học thuật, trang trọng. Tuyệt đối không dùng That hoặc Who sau giới từ.",
            "examples": [
              {
                "en": "The technology symposium to which we submitted our paper takes place in Geneva.",
                "vi": "Hội nghị công nghệ mà chúng tôi đã gửi bài báo khoa học sẽ diễn ra tại Geneva."
              },
              {
                "en": "The candidate with whom the panel conducted the final interview has been offered the role.",
                "vi": "Ứng viên mà hội đồng tiến hành phỏng vấn vòng cuối đã được trao lời mời nhận việc."
              }
            ],
            "signals": [
              "in which",
              "to whom",
              "with which",
              "for whom",
              "under which"
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "Noun + _______ + Noun (không có a/an/the)",
        "rule": "Chỉ sở hữu -> Chọn WHOSE",
        "example": "We interviewed candidates whose qualifications matched our needs."
      },
      {
        "signal": "Giới từ + _______",
        "rule": "CHỈ ĐƯỢC DÙNG WHOM (người) hoặc WHICH (vật) — CẤM dùng That/Who",
        "example": "The committee with which we collaborated was highly supportive."
      },
      {
        "signal": "Dấu phẩy + _______",
        "rule": "Mệnh đề không xác định -> TUYỆT ĐỐI KHÔNG DÙNG THAT",
        "example": "Mr. Patel, who joined last month, has made an immediate impact."
      }
    ],
    "traps": [
      {
        "title": "Bẫy dùng 'THAT' sau dấu phẩy hoặc giới từ",
        "trapDescription": "Học viên có thói quen chọn 'that' vì thấy tiện dụng. Nhưng trong tiếng Anh chuẩn, 'that' cấm đứng sau dấu phẩy và giới từ.",
        "correctRule": "Sau giới từ: in which / to whom. Không có in that.",
        "badExample": "The project in that we invested was successful. (SAI)",
        "goodExample": "The project in which we invested was successful. (ĐÚNG)"
      },
      {
        "title": "Bẫy Lược bỏ Đại từ Quan hệ: Chỉ được lược bỏ khi làm Tân ngữ",
        "trapDescription": "Thí sinh hay nhầm lẫn quy tắc lược bỏ đại từ. Bạn CHỈ ĐƯỢC lược bỏ đại từ quan hệ khi sau nó là một Mệnh đề (S+V). Nếu sau đại từ là Động từ (đại từ làm chủ ngữ), KHÔNG ĐƯỢC tự ý bỏ đại từ trừ khi rút gọn thành V-ing/V-ed.",
        "correctRule": "The report (that) you wrote -> ĐÚNG (làm tân ngữ). The woman who works here -> CẤM bỏ 'who' thành 'The woman works here'.",
        "badExample": "The technician fixed the server was praised. (SAI vì thiếu who hoặc phải rút gọn thành fixing/having fixed)",
        "goodExample": "The technician who fixed the server was praised. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The freelance consultant _______ proposal was approved will begin work next Monday.",
      "options": [
        "A. who",
        "B. whose",
        "C. which",
        "D. whom"
      ],
      "correctIndex": 1,
      "correctOption": "B. whose",
      "explanationStepByStep": [
        "Bước 1: Nhìn từ liền trước: 'consultant' (danh từ chỉ người). Nhìn từ liền sau: 'proposal' (danh từ, bản đề xuất).",
        "Bước 2: Giữa 2 danh từ chỉ quan hệ sở hữu (bản đề xuất CỦA chuyên gia tư vấn) -> Cần đại từ quan hệ sở hữu 'whose'.",
        "Bước 3: Loại (A) who (cần động từ sau), (C) which (chỉ vật), (D) whom (cần đại từ tân ngữ).",
        "Kết luận: Chọn (B) whose."
      ]
    }
  },
  "conditionals": {
    "tagCode": "conditionals",
    "category": "clauses",
    "categoryVi": "Mệnh đề & Câu phức",
    "titleVi": "Câu điều kiện & Thể giả định",
    "taglineVi": "Bộ công thức 3 loại câu điều kiện & mẹo Đảo ngữ kinh điển ETS",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Câu điều kiện diễn đạt điều kiện và kết quả. Các mẫu loại 0–3 là những mẫu giảng dạy phổ biến, ngoài ra có điều kiện hỗn hợp và đảo ngữ với should, were, had.",
      "keyFormulas": [
        "Loại 1 (có thể xảy ra ở hiện tại/tương lai): If + S + V(hiện tại đơn), S + will/can + V-inf",
        "Loại 2 (trái thực tế hiện tại): If + S + V2/were, S + would/could + V-inf",
        "Loại 3 (trái thực tế quá khứ): If + S + had + V3/V-ed, S + would/could have + V3",
        "Đảo ngữ Loại 1: SHOULD + S + V-inf, S + will/can + V-inf (thay cho If S + V)",
        "Đảo ngữ Loại 2: WERE + S + to-V / Were + S..., S + would + V-inf",
        "Đảo ngữ Loại 3: HAD + S + V3/V-ed, S + would have + V3"
      ],
      "deepInsight": "Xác định thời gian và mức độ giả định của cả hai vế. Chỉ dùng đảo ngữ should khi phù hợp với nghĩa điều kiện; dấu phẩy hoặc will ở vế sau không đủ để xác định đáp án."
    },
    "detailedSections": [
      {
        "title": "1. Đảo ngữ Câu điều kiện (Đặc sản đề thi TOEIC)",
        "description": "Văn phong trang trọng thường lược bỏ chữ 'IF' và đảo trợ động từ lên đầu câu.",
        "rules": [
          {
            "title": "Đảo ngữ Câu điều kiện Loại 1 với SHOULD",
            "formula": "SHOULD + S + V-inf, S + will/can + V-inf (hoặc Câu mệnh lệnh: Please + V-inf)",
            "explanation": "Thường dùng trong các thông báo hỗ trợ khách hàng hoặc thư từ trang trọng.",
            "examples": [
              {
                "en": "Should you have any inquiries regarding your booking, please contact customer support.",
                "vi": "Nếu quý khách có bất kỳ câu hỏi nào liên quan đến việc đặt chỗ, xin vui lòng liên hệ bộ phận hỗ trợ khách hàng."
              }
            ],
            "signals": [
              "Should",
              "please contact",
              "do not hesitate"
            ],
            "tip": "Chỗ trống đứng đầu câu + vế sau có 'please' -> Chọn ngay 'Should'. Động từ sau S luôn nguyên mẫu."
          },
          {
            "title": "Đảo ngữ Câu điều kiện Loại 3 với HAD",
            "formula": "HAD + S + V3/V-ed, S + would have + V3/V-ed",
            "explanation": "Diễn tả sự tiếc nuối hoặc giả định trái ngược với quá khứ.",
            "examples": [
              {
                "en": "Had the supplier delivered the components on schedule, we would have met our deadline.",
                "vi": "Nếu nhà cung cấp giao linh kiện đúng lịch trình, chúng tôi đã kịp hạn chót."
              }
            ]
          }
        ]
      },
      {
        "title": "2. Thể giả định thức (Subjunctive Mood) - Yêu cầu & Khuyến nghị",
        "description": "Dùng sau các động từ hoặc tính từ thể hiện sự khẩn cấp, yêu cầu, khuyến nghị.",
        "rules": [
          {
            "title": "Cấu trúc với Động từ Khuyến nghị / Yêu cầu",
            "formula": "S1 + (suggest / recommend / request / require / insist / mandate) + that + S2 + (should) + V-INF",
            "explanation": "Động từ của mệnh đề sau 'that' LUÔN ở dạng nguyên mẫu không chia (V-inf), bất kể S2 là số ít hay số nhiều.",
            "examples": [
              {
                "en": "The doctor strongly recommended that the patient take adequate rest and drink plenty of fluids.",
                "vi": "Bác sĩ khuyến nghị mạnh mẽ rằng bệnh nhân nên nghỉ ngơi đầy đủ và uống nhiều nước."
              }
            ],
            "signals": [
              "recommend that",
              "suggest that",
              "require that",
              "mandate that",
              "imperative that"
            ],
            "tip": "Thấy 'recommend that he...' thì động từ đi sau KHÔNG chia s/es, chọn nguyên mẫu V-inf."
          }
        ]
      },
      {
        "title": "3. Hệ thống 3 Loại Câu Điều kiện Căn bản & Cấu trúc WISH",
        "description": "Quy tắc phối hợp thì nền tảng trước khi bước vào các dạng biến thể đảo ngữ.",
        "rules": [
          {
            "title": "Loại 1: Có thật ở hiện tại hoặc tương lai (Real Condition)",
            "formula": "If + S + V(hiện tại đơn), S + will / can / may + V-inf",
            "explanation": "Diễn tả một tình huống hoàn toàn có khả năng xảy ra trong thực tế công việc.",
            "examples": [
              {
                "en": "If the client approves the revised proposal, we will commence production immediately.",
                "vi": "Nếu khách hàng phê duyệt đề xuất sửa đổi, chúng tôi sẽ bắt đầu sản xuất ngay lập tức."
              }
            ]
          },
          {
            "title": "Loại 2: Trái ngược với thực tế ở hiện tại (Unreal Present)",
            "formula": "If + S + V2/were (dùng WERE cho mọi ngôi), S + would / could + V-inf",
            "explanation": "Giả định một tình huống không có thật hoặc không thể xảy ra ở hiện tại.",
            "examples": [
              {
                "en": "If we had additional warehouse space, we could store more bulk inventory.",
                "vi": "Nếu chúng tôi có thêm không gian nhà kho (hiện tại không có), chúng tôi đã có thể lưu trữ thêm hàng tồn kho số lượng lớn."
              }
            ]
          },
          {
            "title": "Loại 3: Trái ngược với thực tế trong quá khứ (Unreal Past)",
            "formula": "If + S + had + V3/V-ed, S + would / could have + V3/V-ed",
            "explanation": "Bày tỏ sự tiếc nuối hoặc phân tích nguyên nhân về một sự việc đã xảy ra trong quá khứ.",
            "examples": [
              {
                "en": "If the logistics firm had monitored the weather alert, the shipment would not have been delayed.",
                "vi": "Nếu công ty hậu cần theo dõi cảnh báo thời tiết, chuyến hàng đã không bị trì hoãn."
              }
            ]
          },
          {
            "title": "Cấu trúc Ao ước với WISH / IF ONLY",
            "formula": "wish + S + V2/were (ước trái hiện tại)  |  wish + S + had + V3 (ước trái quá khứ)",
            "explanation": "Diễn tả mong ước một điều gì đó khác đi so với thực tế hiện tại hoặc quá khứ.",
            "examples": [
              {
                "en": "The regional manager wishes that our supply chain were more resilient to disruptions.",
                "vi": "Giám đốc khu vực ước rằng chuỗi cung ứng của chúng tôi có khả năng chống chịu tốt hơn trước các sự cố gián đoạn."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "_______ you have any questions, please contact...",
        "rule": "Đảo ngữ Loại 1 trang trọng trong thư từ -> Chọn SHOULD",
        "example": "Should you need further assistance, please do not hesitate to call."
      },
      {
        "signal": "provided that / as long as / unless (= if not)",
        "rule": "Các liên từ điều kiện tương đương IF",
        "example": "You may take leave provided that your manager approves."
      }
    ],
    "traps": [
      {
        "title": "Bẫy Đảo ngữ loại 1: Động từ sau 'Should + S' luôn NGUYÊN MẪU",
        "trapDescription": "Dù chủ ngữ là số ít (he/she/it/anyone), động từ theo sau 'Should' luôn là V-inf, không chia s/es.",
        "correctRule": "Should anyone require... (không phải requires).",
        "badExample": "Should Mr. Smith needs help... (SAI)",
        "goodExample": "Should Mr. Smith need help... (ĐÚNG)"
      },
      {
        "title": "Bẫy 'Unless' mang sẵn nghĩa phủ định (= If not), không thêm 'not'",
        "trapDescription": "Unless thường có nghĩa if not, nên không thêm phủ định nếu làm đổi nghĩa dự định. Mệnh đề phủ định sau unless vẫn có thể đúng khi ngữ cảnh yêu cầu.",
        "correctRule": "Unless + S + V(khẳng định), S + will / can...",
        "badExample": "Unless you do not submit the warranty card, repairs are not covered. (SAI)",
        "goodExample": "Unless you submit the warranty card, repairs are not covered. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "_______ you require additional information regarding the conference, please email the coordinator.",
      "options": [
        "A. Unless",
        "B. Should",
        "C. Although",
        "D. Because"
      ],
      "correctIndex": 1,
      "correctOption": "B. Should",
      "explanationStepByStep": [
        "Bước 1: Quan sát câu: Vế sau là câu mệnh lệnh 'please email...'. Vế trước bắt đầu bằng một chỗ trống và không có 'if'.",
        "Bước 2: Đây là cấu trúc đảo ngữ trang trọng của câu điều kiện loại 1: 'Should + S + V-inf' thay cho 'If you require'.",
        "Bước 3: Loại (A) Unless (mang nghĩa phủ định 'nếu không', không hợp lý), (C) Although, (D) Because.",
        "Kết luận: Chọn (B) Should."
      ]
    }
  },
  "comparisons": {
    "tagCode": "comparisons",
    "category": "structures",
    "categoryVi": "Cấu trúc & Liên kết",
    "titleVi": "Cấu trúc so sánh (Comparisons)",
    "taglineVi": "Phân biệt so sánh bằng, hơn, nhất và các từ nhấn mạnh so sánh",
    "estimatedMinutes": 7,
    "coreRule": {
      "definition": "So sánh diễn đạt quan hệ hơn, bằng hoặc nhất, cùng các mẫu đặc biệt. Dạng của tính từ/trạng từ phụ thuộc cấu trúc, gồm cả dạng bất quy tắc.",
      "keyFormulas": [
        "So sánh bằng: as + adj/adv + as (ở giữa LUÔN là dạng nguyên thể)",
        "So sánh hơn: adj-er / more + adj/adv + THAN",
        "So sánh nhất: the + adj-est / the most + adj/adv",
        "So sánh kép: The + so sánh hơn..., the + so sánh hơn...",
        "Từ nhấn mạnh so sánh hơn: much, far, significantly, substantially + MORE / adj-er (KHÔNG dùng very)"
      ],
      "deepInsight": "Xác định đối tượng và quan hệ so sánh. Với than thường xét dạng so sánh hơn, gồm better/worse; trong as + adj/adv + as dùng dạng cơ bản. Kiểm tra nghĩa và các cấu trúc đặc biệt."
    },
    "detailedSections": [
      {
        "title": "1. Các Trạng từ nhấn mạnh So sánh hơn (Điểm nóng đề thi)",
        "description": "ETS rất hay kiểm tra từ đứng trước dạng so sánh hơn để tăng mức độ.",
        "rules": [
          {
            "title": "Trạng từ chỉ mức độ đi với So sánh hơn",
            "formula": "much / far / significantly / considerably / substantially + MORE / Adj-er",
            "explanation": "Các từ này mang nghĩa 'nhiều hơn đáng kể'. TUYỆT ĐỐI KHÔNG dùng 'very' trước so sánh hơn.",
            "examples": [
              {
                "en": "The upgraded server system is significantly faster than the old setup.",
                "vi": "Hệ thống máy chủ được nâng cấp nhanh hơn đáng kể so với cấu hình cũ."
              }
            ],
            "signals": [
              "much",
              "far",
              "significantly",
              "considerably",
              "substantially"
            ],
            "tip": "Much, far, significantly, slightly, a little... có thể bổ nghĩa cho so sánh hơn tùy mức độ và ngữ cảnh; xác định vị trí từ cần điền."
          }
        ]
      },
      {
        "title": "2. So sánh bằng & So sánh kép",
        "description": "Cấu trúc đồng đẳng và cấu trúc 'càng... càng...'.",
        "rules": [
          {
            "title": "So sánh bằng với AS... AS",
            "formula": "as + ADJ / ADV (nguyên mẫu) + as",
            "explanation": "Giữa hai chữ 'as' bắt buộc là tính từ hoặc trạng từ ở dạng nguyên thể, không thêm -er hay more.",
            "examples": [
              {
                "en": "Please return the signed agreement as promptly as possible.",
                "vi": "Vui lòng gửi lại thỏa thuận đã ký càng nhanh càng tốt."
              }
            ]
          },
          {
            "title": "So sánh kép (The more... the more...)",
            "formula": "The + so sánh hơn (+ S + V), the + so sánh hơn (+ S + V)",
            "explanation": "Càng... thì càng...",
            "examples": [
              {
                "en": "The more thoroughly you analyze the market data, the better your strategic decisions will be.",
                "vi": "Bạn phân tích dữ liệu thị trường càng kỹ lưỡng thì các quyết định chiến lược sẽ càng chuẩn xác."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Quy tắc Biến đổi Tính từ/Trạng từ Ngắn vs Dài và So sánh Bội số",
        "description": "Nắm vững nguyên tắc hình thành dạng so sánh và so sánh gấp nhiều lần.",
        "rules": [
          {
            "title": "Tính từ ngắn vs Tính từ dài & Bất quy tắc",
            "formula": "1 âm tiết: adj-er / adj-est  |  2 âm tiết tận cùng -y: -ier / -iest  |  >=2 âm tiết: more / most",
            "explanation": "Bất quy tắc: good/well -> better -> best; bad/badly -> worse -> worst; far -> further/farther -> furthest/farthest.",
            "examples": [
              {
                "en": "The revised user interface is simpler and more intuitive than the legacy system.",
                "vi": "Giao diện người dùng sửa đổi đơn giản hơn và trực quan hơn so với hệ thống cũ."
              },
              {
                "en": "For further information regarding corporate subscriptions, please contact sales.",
                "vi": "Để biết thêm thông tin chi tiết về các gói đăng ký doanh nghiệp, xin vui lòng liên hệ bộ phận kinh doanh."
              }
            ]
          },
          {
            "title": "So sánh Bội số (Multiple Comparisons)",
            "formula": "S + V + multiple (twice / three times / four times) + AS + adj/adv + AS + Noun",
            "explanation": "Dùng để so sánh tỷ lệ gấp mấy lần giữa hai đối tượng kinh doanh hoặc số liệu tài chính.",
            "examples": [
              {
                "en": "Online sales volume this holiday season was twice as high as that of last year.",
                "vi": "Doanh số bán hàng trực tuyến mùa lễ này cao gấp đôi so với năm ngoái."
              }
            ],
            "signals": [
              "twice as",
              "three times as",
              "half as"
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "much / far / significantly / considerably + _______",
        "rule": "Nhấn mạnh so sánh hơn -> Đi với SO SÁNH HƠN",
        "example": "The revised plan is significantly more cost-effective."
      },
      {
        "signal": "as + _______ + as",
        "rule": "Dạng nguyên mẫu của Tính từ hoặc Trạng từ",
        "example": "Please reply as promptly as possible."
      }
    ],
    "traps": [
      {
        "title": "Bẫy dùng 'very' để bổ nghĩa cho so sánh hơn",
        "trapDescription": "Học viên hay nói 'very more expensive'. Trong ngữ pháp chuẩn, 'very' chỉ bổ nghĩa cho tính từ thường, cấm đi với so sánh hơn.",
        "correctRule": "Dùng much / far / substantially thay vì very.",
        "badExample": "This model is very faster than the old one. (SAI)",
        "goodExample": "This model is much faster than the old one. (ĐÚNG)"
      },
      {
        "title": "Bẫy Chọn Tính từ vs Trạng từ trong Cấu trúc So sánh với THAN",
        "trapDescription": "Khi thấy 'than', thí sinh thường chọn ngay dạng so sánh của tính từ (more efficient) mà quên quan sát động từ chính đứng trước.",
        "correctRule": "Động từ thường (operate, perform, speak) cần TRẠNG TỪ: more efficiently than. Động từ Be/Linking Verb cần TÍNH TỪ: is more efficient than.",
        "badExample": "The newly installed assembly line runs more efficient than the old one. (SAI vì runs là động từ thường)",
        "goodExample": "The newly installed assembly line runs more efficiently than the old one. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The updated database software operates _______ than the previous version.",
      "options": [
        "A. more efficient",
        "B. more efficiently",
        "C. efficient",
        "D. most efficiently"
      ],
      "correctIndex": 1,
      "correctOption": "B. more efficiently",
      "explanationStepByStep": [
        "Bước 1: Thấy từ 'than' -> Cần dạng so sánh hơn -> Loại (C) và (D).",
        "Bước 2: Nhìn động từ đứng trước: 'operates' là động từ thường -> Cần một TRẠNG TỪ bổ nghĩa, không thể dùng tính từ.",
        "Bước 3: Dạng so sánh hơn của trạng từ là 'more efficiently'.",
        "Kết luận: Chọn (B) more efficiently."
      ]
    }
  },
  "nouns_pronouns": {
    "tagCode": "nouns_pronouns",
    "category": "words_phrases",
    "categoryVi": "Từ loại & Vị trí",
    "titleVi": "Danh từ & Đại từ (Nouns & Pronouns)",
    "taglineVi": "Quy tắc Đại từ phản thân, Đại từ sở hữu và Danh từ không đếm được",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Danh từ có thể làm trung tâm cụm danh từ; đại từ thay thế hoặc quy chiếu đến đối tượng đã biết. Chọn đại từ theo chức năng chủ ngữ, tân ngữ, sở hữu hoặc phản thân.",
      "keyFormulas": [
        "Đại từ nhân xưng: I/He/She/They (làm S); Me/Him/Her/Them (làm O)",
        "Tính từ sở hữu: My/His/Her/Their + DANH TỪ",
        "Đại từ sở hữu: Mine/His/Hers/Theirs = Tính từ sở hữu + Danh từ (đứng độc lập)",
        "Đại từ phản thân: -self/-selves (nhấn mạnh chủ ngữ hoặc dùng khi S và O cùng là một đối tượng)",
        "Cụm 'by oneself' = on one's own = alone (tự mình làm)"
      ],
      "deepInsight": "Xác định vai trò trong câu và đối tượng quy chiếu. Their book khác theirs; by themselves có thể chỉ tự mình, nhưng by them cũng đúng khi chỉ tác nhân của câu bị động."
    },
    "detailedSections": [
      {
        "title": "1. Bảng phân biệt các dạng Đại từ",
        "description": "Nắm vững chức năng của từng dạng đại từ để điền đúng vào chỗ trống.",
        "rules": [
          {
            "title": "Tính từ sở hữu vs Đại từ sở hữu",
            "formula": "Tính từ sở hữu + NOUN  |  Đại từ sở hữu = Tính từ sở hữu + Noun (đứng độc lập)",
            "explanation": "Đại từ chủ ngữ they thay cho đối tượng số nhiều đã nhắc đến. Tính từ sở hữu (their, our, his, her) đứng trước cụm danh từ; đại từ sở hữu (theirs, ours, hers) đứng độc lập thay cho cụm danh từ sở hữu.",
            "examples": [
              {
                "en": "Our sales figures exceeded their expectations.",
                "vi": "Số liệu doanh thu của chúng tôi đã vượt quá kỳ vọng của họ. (their + danh từ)."
              },
              {
                "en": "Your presentation was informative, and ours was equally well received.",
                "vi": "Bài thuyết trình của bạn rất nhiều thông tin, và bài của chúng tôi (ours) cũng được đón nhận tốt không kém."
              }
            ]
          },
          {
            "title": "Đại từ phản thân (-self, -selves)",
            "formula": "by + oneself = on one's own (tự thân làm)  |  S + V + O + oneself (nhấn mạnh)",
            "explanation": "Dùng để nhấn mạnh chủ ngữ tự làm việc mà không cần ai giúp đỡ.",
            "examples": [
              {
                "en": "The software engineer resolved the complex network glitch by himself.",
                "vi": "Kỹ sư phần mềm đã tự mình giải quyết sự cố mạng phức tạp."
              }
            ],
            "signals": [
              "by himself",
              "by herself",
              "by themselves",
              "on their own"
            ]
          }
        ]
      },
      {
        "title": "2. Danh từ không đếm được phổ biến trong đời sống & đề thi",
        "description": "Các danh từ này KHÔNG BAO GIỜ có đuôi -s/es và KHÔNG đi với mạo từ a/an.",
        "rules": [
          {
            "title": "Danh sách Danh từ không đếm được kinh điển",
            "formula": "information, equipment, luggage, baggage, advice, furniture, merchandise, machinery",
            "explanation": "Luôn đi với động từ số ít và không có dạng số nhiều.",
            "examples": [
              {
                "en": "Passengers were advised to keep their luggage within the weight limit.",
                "vi": "Hành khách được khuyên nên giữ hành lý (luggage) trong giới hạn trọng lượng quy định."
              },
              {
                "en": "The visitor asked the front desk for detailed tourist information about the city.",
                "vi": "Khách tham quan đã hỏi quầy lễ tân để xin thông tin du lịch chi tiết về thành phố."
              }
            ],
            "tip": "Từ 'equipment' và 'information' không bao giờ có đuôi -s trong tiếng Anh chuẩn."
          }
        ]
      },
      {
        "title": "3. Lượng từ & Từ Hạn định theo Loại Danh từ (Quantifiers & Determiners)",
        "description": "Phân biệt chính xác từ chỉ số lượng đi với danh từ đếm được số nhiều vs không đếm được.",
        "rules": [
          {
            "title": "Lượng từ đi với Danh từ Không đếm được",
            "formula": "much / little / a little / a great amount of / a great deal of + UNCOUNTABLE NOUN",
            "explanation": "Các từ này chỉ đi với danh từ không đếm được (information, equipment, advice, luggage, feedback).",
            "examples": [
              {
                "en": "The committee spent a great deal of time analyzing the audit discrepancies.",
                "vi": "Ủy ban đã dành rất nhiều thời gian để phân tích các điểm sai lệch trong kiểm toán."
              }
            ]
          },
          {
            "title": "Lượng từ đi với Danh từ Đếm được Số nhiều",
            "formula": "many / few / a few / several / a number of + PLURAL COUNTABLE NOUN",
            "explanation": "Các từ này bắt buộc đi với danh từ có đuôi -s/es hoặc danh từ số nhiều bất quy tắc.",
            "examples": [
              {
                "en": "Several qualified candidates applied for the senior financial analyst position.",
                "vi": "Nhiều ứng viên có năng lực đã nộp đơn ứng tuyển vào vị trí chuyên viên phân tích tài chính cấp cao."
              }
            ]
          },
          {
            "title": "Sắc thái khác biệt: Few vs A few & Little vs A little",
            "formula": "few / little (rất ít, hầu như không có - tiêu cực)  VS  a few / a little (một vài, một chút - tích cực)",
            "explanation": "'Few' và 'little' mang hàm ý thiếu thốn; 'A few' và 'A little' mang hàm ý vẫn đủ dùng.",
            "examples": [
              {
                "en": "We had a little time before the flight, so we reviewed the contract draft.",
                "vi": "Chúng tôi còn một chút thời gian trước chuyến bay, nên chúng tôi đã xem lại bản thảo hợp đồng (đủ thời gian để làm)."
              },
              {
                "en": "Unfortunately, few participants attended the optional safety briefing.",
                "vi": "Thật không may, rất ít người tham dự buổi phổ biến an toàn không bắt buộc (mang nghĩa tiêu cực, hầu như không có ai)."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "by + _______ (ở cuối câu)",
        "rule": "Chọn Đại từ phản thân (-self / -selves)",
        "example": "The software engineer resolved the server error by himself."
      },
      {
        "signal": "_______ + Danh từ",
        "rule": "Chọn Tính từ sở hữu (our, their, his, her, its)",
        "example": "All participants received their registration packets."
      }
    ],
    "traps": [
      {
        "title": "Bẫy Đại từ sở hữu (Theirs/Hers) vs Tính từ sở hữu (Their/Her)",
        "trapDescription": "Đại từ sở hữu đã bao gồm cả danh từ bên trong nó, nên KHÔNG ĐƯỢC có thêm danh từ theo sau.",
        "correctRule": "their car = theirs. Không dùng: theirs car.",
        "badExample": "We received theirs application. (SAI)",
        "goodExample": "We received their application. (ĐÚNG)"
      },
      {
        "title": "Bẫy Phân biệt 'Few / Little' (tiêu cực) vs 'A few / A little' (tích cực)",
        "trapDescription": "Trong các câu có từ chỉ thái độ tiêu cực như 'hardly, unfortunately, difficult', đề thi thường kiểm tra sắc thái 'few / little' (không có mạo từ 'a').",
        "correctRule": "few/little = hầu như không có (negative); a few/a little = một vài/một ít đủ dùng (positive).",
        "badExample": "Because there was a little interest in the workshop, it was canceled. (SAI vì canceled chứng tỏ không có ai)",
        "goodExample": "Because there was little interest in the workshop, it was canceled. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "Because Ms. Watson had prior experience in event planning, she organized the annual gala by _______.",
      "options": [
        "A. her",
        "B. herself",
        "C. hers",
        "D. she"
      ],
      "correctIndex": 1,
      "correctOption": "B. herself",
      "explanationStepByStep": [
        "Bước 1: Nhìn vị trí chỗ trống: Nằm sau giới từ 'by' ở cuối câu hoàn chỉnh.",
        "Bước 2: Cụm thành ngữ cố định: 'by + đại từ phản thân' diễn đạt ý tự thân làm mà không cần ai giúp đỡ.",
        "Bước 3: Chủ ngữ là 'she' -> Đại từ phản thân tương ứng là 'herself'.",
        "Kết luận: Chọn (B) herself."
      ]
    }
  },
  "adjectives_adverbs": {
    "tagCode": "adjectives_adverbs",
    "category": "words_phrases",
    "categoryVi": "Từ loại & Vị trí",
    "titleVi": "Tính từ & Trạng từ",
    "taglineVi": "Phân biệt Tính từ chỉ cảm xúc vs Tính từ chỉ tính chất, vị trí trạng từ",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Tính từ thường bổ nghĩa cho danh từ hoặc làm bổ ngữ sau động từ nối; trạng từ có thể bổ nghĩa cho động từ, tính từ, trạng từ khác hoặc cả mệnh đề.",
      "keyFormulas": [
        "Linking Verb + TÍNH TỪ: remain / become / seem / appear / feel + ADJ",
        "Cấu trúc Find/Keep/Make + O + TÍNH TỪ (giữ/khiến cho ai/cái gì như thế nào)",
        "Tính từ đuôi -ed: Diễn tả cảm xúc của con người (interested, excited, pleased)",
        "Tính từ đuôi -ing: Diễn tả tính chất của sự vật, sự việc (interesting, exciting, pleasing)"
      ],
      "deepInsight": "Tìm chính xác thành phần cần bổ nghĩa. Với keep/make/find + O, xét mẫu bổ ngữ và nghĩa: keep it safe, make him work, find it easily. Không mặc định mọi chỗ sau tân ngữ đều là tính từ."
    },
    "detailedSections": [
      {
        "title": "1. Vị trí & Cấu trúc đặc biệt của Tính từ",
        "description": "Các cấu trúc tính từ hay bẫy trong đề thi TOEIC.",
        "rules": [
          {
            "title": "Cấu trúc Keep / Make / Find + Tân ngữ + Tính từ",
            "formula": "keep / make / find / leave + Object + ADJECTIVE",
            "explanation": "Dù dịch sang tiếng Việt có từ 'một cách...', cấu trúc ngữ pháp bắt buộc dùng Tính từ.",
            "examples": [
              {
                "en": "The automated security system keeps customer credentials completely secure.",
                "vi": "Hệ thống bảo mật tự động giữ cho thông tin đăng nhập của khách hàng hoàn toàn an toàn."
              }
            ]
          },
          {
            "title": "Phân biệt Tính từ đuôi -ed (cảm xúc) vs -ing (bản chất)",
            "formula": "Người + feel + V-ed  |  Vật/Sự việc + is + V-ing",
            "explanation": "-ed diễn tả cảm nhận của con người; -ing diễn tả tính chất của đối tượng.",
            "examples": [
              {
                "en": "The employees were satisfied with the annual bonus package.",
                "vi": "Các nhân viên cảm thấy hài lòng với gói tiền thưởng hàng năm."
              },
              {
                "en": "The financial forecast showed satisfying growth figures.",
                "vi": "Dự báo tài chính cho thấy các số liệu tăng trưởng đáng hài lòng."
              }
            ]
          }
        ]
      },
      {
        "title": "2. Các Cặp Tính từ & Trạng từ Dễ Gây Nhầm Lẫn Kinh Điển",
        "description": "Các cặp từ có hình thức bề ngoài rất giống nhau nhưng ngữ nghĩa và ngữ pháp trái ngược hoàn toàn.",
        "rules": [
          {
            "title": "Hard (chăm chỉ / vất vả / cứng) vs Hardly (hầu như không)",
            "formula": "work / study + HARD (trạng từ)  |  HARDLY + verb (trạng từ bán phủ định)",
            "explanation": "Trạng từ thể cách bổ nghĩa cho động từ, ví dụ drive carefully. Hard vừa là tính từ vừa là trạng từ (work hard); hardly có nghĩa là hầu như không.",
            "examples": [
              {
                "en": "The development team worked extraordinarily hard to meet the quarterly milestone.",
                "vi": "Đội ngũ phát triển đã làm việc cực kỳ chăm chỉ để đạt được mốc tiến độ quý."
              },
              {
                "en": "The projector bulb was so dim that attendees could hardly read the slides.",
                "vi": "Bóng đèn máy chiếu mờ đến mức người tham dự hầu như không thể đọc được nội dung trên slide."
              }
            ]
          },
          {
            "title": "Late (muộn, trễ) vs Lately (gần đây = recently)",
            "formula": "arrive / submit + LATE  |  have done something + LATELY",
            "explanation": "'Late' chỉ thời gian trễ; 'Lately' là trạng từ thời gian đi với thì hiện tại hoàn thành.",
            "examples": [
              {
                "en": "Due to flight delays, the guest speaker arrived late to the conference.",
                "vi": "Do các chuyến bay bị hoãn, diễn giả khách mời đã đến hội nghị muộn."
              },
              {
                "en": "Have you noticed any noticeable shifts in customer demand lately?",
                "vi": "Gần đây bạn có nhận thấy sự thay đổi đáng kể nào trong nhu cầu của khách hàng không?"
              }
            ]
          },
          {
            "title": "Near (gần về khoảng cách) vs Nearly (gần như = almost)",
            "formula": "near + location (giới từ/tính từ)  |  nearly + số lượng / tính từ (trạng từ mức độ)",
            "explanation": "'Near' nói về vị trí địa lý; 'Nearly' dùng trước số lượng để chỉ sự suýt soát (nearly 500 participants).",
            "examples": [
              {
                "en": "Nearly 300 prospective buyers registered for the property preview exhibition.",
                "vi": "Gần 300 khách hàng tiềm năng đã đăng ký tham quan triển lãm giới thiệu bất động sản."
              }
            ]
          },
          {
            "title": "High (vị trí cao) vs Highly (rất, ở mức độ cao)",
            "formula": "high (vị trí cao vật lý)  |  HIGHLY + recommended / qualified / regarded / successful",
            "explanation": "'Highly' là trạng từ chỉ mức độ đánh giá cao, thường đi cùng các tính từ phân từ.",
            "examples": [
              {
                "en": "The revised compliance handbook is highly recommended for intermediate learners.",
                "vi": "Cuốn cẩm nang quy trình sửa đổi được đánh giá rất cao dành cho học viên trình độ trung cấp."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Vị trí Chuẩn của Trạng từ trong Câu",
        "description": "Quy tắc định vị trạng từ trong các cấu trúc câu phức tạp.",
        "rules": [
          {
            "title": "Trạng từ tần suất (always, often, usually, rarely, never)",
            "formula": "S + ADV + Verb thường  |  S + BE / Modal / Trợ động từ + ADV",
            "explanation": "Đứng trước động từ thường, đứng sau động từ to-be hoặc trợ động từ đầu tiên.",
            "examples": [
              {
                "en": "Our quality control team regularly inspects finished goods before shipment.",
                "vi": "Đội ngũ kiểm soát chất lượng thường xuyên kiểm tra thành phẩm trước khi xuất kho."
              },
              {
                "en": "The internal server is currently undergoing scheduled system maintenance.",
                "vi": "Máy chủ nội bộ hiện đang trải qua đợt bảo trì hệ thống theo lịch trình."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "make / keep / find + O + _______",
        "rule": "Chọn TÍNH TỪ (Adjective)",
        "example": "Please keep the storage facility secure at all times."
      },
      {
        "signal": "remain / become + _______",
        "rule": "Khi remain, become hoặc seem là động từ nối, tính từ có thể làm bổ ngữ mô tả chủ ngữ (seem clear).",
        "example": "Fuel prices remain volatile due to global shortages."
      }
    ],
    "traps": [
      {
        "title": "Bẫy chọn Trạng từ sau 'keep / make + Tân ngữ'",
        "trapDescription": "Vì dịch sang tiếng Việt có chữ 'một cách...' nên học viên hay chọn trạng từ có -ly.",
        "correctRule": "Cấu trúc cố định: keep + O + Adj. Không dùng Adv.",
        "badExample": "We want to make the process easily. (SAI)",
        "goodExample": "We want to make the process easy. (ĐÚNG)"
      },
      {
        "title": "Bẫy 'Hard' vs 'Hardly' & 'Late' vs 'Lately'",
        "trapDescription": "Thí sinh có thói quen hễ thấy trạng từ là thêm đuôi -ly. 'Hardly' và 'Lately' có nghĩa hoàn toàn khác biệt với 'Hard' và 'Late'.",
        "correctRule": "work hard (chăm chỉ); hardly ever (hầu như không bao giờ); arrive late (đến muộn); seen lately (gặp gần đây).",
        "badExample": "The staff worked hardly to finalize the contract. (SAI vì nghĩa biến thành 'hầu như không làm')",
        "goodExample": "The staff worked hard to finalize the contract. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "To ensure client confidentiality, the firm must keep all financial records _______.",
      "options": [
        "A. confidential",
        "B. confidentially",
        "C. confidentiality",
        "D. confide"
      ],
      "correctIndex": 0,
      "correctOption": "A. confidential",
      "explanationStepByStep": [
        "Bước 1: Nhận diện cấu trúc động từ 'keep': keep + Tân ngữ ('all financial records') + TÍNH TỪ.",
        "Bước 2: Cần tìm một tính từ mang nghĩa 'bảo mật'.",
        "Bước 3: Nhận diện từ loại: (A) confidential (tính từ đuôi -ial); (B) confidentially (trạng từ -ly); (C) danh từ; (D) động từ.",
        "Kết luận: Chọn (A) confidential."
      ]
    }
  },
  "modals": {
    "tagCode": "modals",
    "category": "verbs",
    "categoryVi": "Động từ & Thời gian",
    "titleVi": "Động từ khuyết thiếu (Modal Verbs)",
    "taglineVi": "Quy tắc Động từ khuyết thiếu & Cấu trúc giả định thức diễn đạt nguyện vọng",
    "estimatedMinutes": 7,
    "coreRule": {
      "definition": "Modal chính như can, could, may, might, must, should, will, would diễn đạt khả năng, nghĩa vụ, lời khuyên hoặc ý nghĩa khác theo ngữ cảnh. Sau modal chính dùng dạng nguyên mẫu không to.",
      "keyFormulas": [
        "Modal verb + V-inf (không chia số ít/số nhiều, không to, không V-ing)",
        "Must / Have to: Bắt buộc (Must = bắt buộc theo quy định nội tại, Have to = hoàn cảnh ép buộc)",
        "Should / Ought to / Had better: Lời khuyên, khuyến nghị",
        "Should have + V3: Đáng lẽ ra nên làm trong quá khứ nhưng đã không làm"
      ],
      "deepInsight": "Phân biệt modal + V, modal + be + tính từ/cụm danh từ, modal + be + V-ing (tiếp diễn), modal + be + V3 (bị động) và modal + have + V3 (hoàn thành). Có be không đồng nghĩa bị động."
    },
    "detailedSections": [
      {
        "title": "1. Cấu trúc Động từ khuyết thiếu trong Quá khứ",
        "description": "Diễn tả sự suy đoán hoặc nuối tiếc về một việc đã xảy ra.",
        "rules": [
          {
            "title": "Should have + V3/V-ed vs Must have + V3/V-ed",
            "formula": "should have + V3 (đáng lẽ nên làm)  |  must have + V3 (chắc hẳn đã xảy ra)",
            "explanation": "Thường gặp trong các đoạn hội thoại giải trình công việc hoặc báo cáo sự cố.",
            "examples": [
              {
                "en": "The technician should have checked the wiring before activating the machine.",
                "vi": "Kỹ thuật viên đáng lẽ ra nên kiểm tra dây điện trước khi kích hoạt máy móc."
              },
              {
                "en": "Mr. Lee must have missed the announcement because he was not in the auditorium.",
                "vi": "Ông Lee chắc hẳn đã bỏ lỡ thông báo vì ông không có mặt trong hội trường."
              }
            ]
          }
        ]
      },
      {
        "title": "2. Mức độ Bắt buộc, Cấm đoán & Miễn trừ: Must vs Have to vs Mustn't vs Don't have to",
        "description": "Các sắc thái nghĩa quyết định độ chính xác trong các quy định và thông báo nội bộ.",
        "rules": [
          {
            "title": "Must (Bắt buộc theo luật/quy định nội bộ) vs Have to (Bắt buộc do ngoại cảnh)",
            "formula": "must + V-inf  |  have/has to + V-inf",
            "explanation": "Must và have to đều có thể diễn đạt nghĩa vụ. Sau must dùng động từ nguyên mẫu. Must be + tính từ (must be ready) mô tả trạng thái; must be + V3 (must be signed) là bị động, chủ ngữ chịu tác động.",
            "examples": [
              {
                "en": "All visitors must display their security passes prominently while on the corporate premises.",
                "vi": "Tất cả khách tham quan bắt buộc phải đeo thẻ an ninh rõ ràng khi ở trong khuôn viên công ty."
              },
              {
                "en": "Due to the power outage, employees have to complete their paper documentation manually.",
                "vi": "Do mất điện, các nhân viên phải hoàn thành hồ sơ giấy tờ bằng tay."
              }
            ]
          },
          {
            "title": "Must not (Mustn't) = CẤM TUYỆT ĐỐI  VS  Don't have to / Needn't = KHÔNG CẦN THIẾT",
            "formula": "must not + V-inf (cấm làm, sai luật)  |  don't have to / needn't + V-inf (không bắt buộc, tùy chọn)",
            "explanation": "Điểm phân hóa cực lớn trong đề thi Part 5: 'Mustn't' là sự cấm đoán; 'Don't have to' chỉ sự không bắt buộc, ai muốn làm thì vẫn được.",
            "examples": [
              {
                "en": "Unauthorized personnel must not enter the high-voltage electrical facility.",
                "vi": "Nhân viên không có thẩm quyền tuyệt đối không được vào khu vực điện cao thế (CẤM)."
              },
              {
                "en": "Staff members do not have to attend the orientation session if they have already completed it online.",
                "vi": "Các nhân viên không cần phải tham dự buổi định hướng nếu họ đã hoàn thành trực tuyến từ trước (TÙY CHỌN)."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Suy luận Logic & Khả năng ở Hiện tại: Must vs Can't vs May/Might",
        "description": "Đánh giá mức độ chắc chắn của sự việc dựa trên các bằng chứng hiện có.",
        "rules": [
          {
            "title": "Must (Chắc chắn 99% là đúng) vs Can't (Chắc chắn 99% không thể xảy ra)",
            "formula": "must + V-inf (suy đoán chắc chắn khẳng định)  |  can't + V-inf (suy đoán chắc chắn phủ định)",
            "explanation": "Dựa vào chứng cứ hiển nhiên để đưa ra kết luận logic.",
            "examples": [
              {
                "en": "He has been in conference meetings non-stop for eight hours; he must be exhausted.",
                "vi": "Anh ấy họp liên tục không nghỉ suốt 8 tiếng; chắc hẳn anh ấy đang kiệt sức."
              },
              {
                "en": "The quarterly revenue figures can't be negative; all our product lines recorded record sales.",
                "vi": "Số liệu doanh thu quý không thể nào âm được; tất cả các dòng sản phẩm của chúng tôi đều đạt doanh số kỷ lục."
              }
            ]
          },
          {
            "title": "May / Might / Could (Có khả năng, không chắc chắn 50/50)",
            "formula": "may / might / could + V-inf",
            "explanation": "Diễn tả một khả năng có thể xảy ra trong tương lai hoặc hiện tại.",
            "examples": [
              {
                "en": "Inclement weather conditions might cause minor delays in flight departures.",
                "vi": "Điều kiện thời tiết khắc nghiệt có thể gây ra những sự chậm trễ nhỏ trong các chuyến bay khởi hành."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "must / should / cannot + _______",
        "rule": "Động từ nguyên mẫu V-inf",
        "example": "All visitors must register at the reception desk."
      },
      {
        "signal": "suggest / recommend / require that + S + (should) + V-inf",
        "rule": "Trong mệnh đề giả định mandative sau một số động từ/tính từ yêu cầu, có thể dùng dạng nguyên mẫu; that không tự động kích hoạt thể giả định",
        "example": "The doctor recommended that the patient get plenty of rest."
      }
    ],
    "traps": [
      {
        "title": "Bẫy thể giả định (Subjunctive): S số ít nhưng V vẫn nguyên mẫu",
        "trapDescription": "Sau các động từ yêu cầu/đề xuất (suggest, recommend, demand, request, require, insist) + that + S, động từ đi sau KHÔNG chia s/es dù chủ ngữ là số ít vì ngầm có chữ 'should'.",
        "correctRule": "recommend that he submit (không chia submits).",
        "badExample": "The supervisor requested that John arrives on time. (SAI)",
        "goodExample": "The supervisor requested that John arrive on time. (ĐÚNG)"
      },
      {
        "title": "Bẫy Phân biệt 'Mustn't' (Cấm đoán) vs 'Don't have to / Needn't' (Không bắt buộc)",
        "trapDescription": "Khi diễn đạt ý 'bạn không cần phải làm việc đó nếu không thích', thí sinh hay dùng 'mustn't' vì nghĩ 'must not = không phải'. Thực chất 'mustn't' là CẤM TUYỆT ĐỐI.",
        "correctRule": "Cấm làm: must not. Không cần thiết làm: do not have to / needn't.",
        "badExample": "You mustn't pay for parking because it is free on Sundays. (SAI vì free là không cần trả tiền, không phải cấm trả)",
        "goodExample": "You don't have to pay for parking because it is free on Sundays. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The committee suggested that each division director _______ a revised budget by Friday.",
      "options": [
        "A. submits",
        "B. submit",
        "C. submitted",
        "D. will submit"
      ],
      "correctIndex": 1,
      "correctOption": "B. submit",
      "explanationStepByStep": [
        "Bước 1: Nhận diện cấu trúc thể giả định: 'suggested that + S + (should) + V-inf'.",
        "Bước 2: Mặc dù chủ ngữ 'each division director' là số ít, động từ bắt buộc phải ở dạng nguyên mẫu không chia.",
        "Bước 3: Loại (A) submits (chia số ít), (C) quá khứ, (D) tương lai.",
        "Kết luận: Chọn (B) submit."
      ]
    }
  },
  "inversion": {
    "tagCode": "inversion",
    "category": "structures",
    "categoryVi": "Cấu trúc & Liên kết",
    "titleVi": "Đảo ngữ (Inversion)",
    "taglineVi": "Nhận diện cấu trúc đảo ngữ với từ phủ định và Only",
    "estimatedMinutes": 7,
    "coreRule": {
      "definition": "Đảo ngữ trong các mẫu nhấn mạnh thường đưa trợ động từ hoặc be lên trước chủ ngữ. Một số trạng từ phủ định/hạn định đặt đầu mệnh đề kích hoạt đảo ngữ; cũng có đảo ngữ điều kiện.",
      "keyFormulas": [
        "Từ phủ định + Trợ động từ + S + V-inf (Never, Rarely, Seldom, Little, Hardly)",
        "Only when / Only after / Only by + Mệnh đề/Cụm từ + Trợ động từ + S + V-inf",
        "Under no circumstances / At no time + Trợ động từ + S + V",
        "Not only + Trợ động từ + S + V..., but also..."
      ],
      "deepInsight": "Với Never have I seen it, have lên trước I và seen vẫn là V3. Nếu chưa có trợ động từ ở thì đơn, dùng do/does/did khi thích hợp. Không mặc định động từ sau chủ ngữ luôn là V nguyên mẫu."
    },
    "detailedSections": [
      {
        "title": "1. Đảo ngữ với Trạng từ phủ định đứng đầu câu",
        "description": "Khi các từ phủ định đứng đầu câu, trợ động từ được đưa lên trước chủ ngữ.",
        "rules": [
          {
            "title": "Trạng từ bán phủ định: Seldom, Rarely, Never, Hardly",
            "formula": "Seldom / Rarely / Never + do/does/did + S + V-inf; hoặc has/have + S + V3",
            "explanation": "Dùng để nhấn mạnh mức độ hiếm hoi, bất ngờ hoặc thành tích đặc biệt.",
            "examples": [
              {
                "en": "Rarely has a young athlete achieved such outstanding success so quickly.",
                "vi": "Hiếm khi một vận động viên trẻ đạt được thành tích xuất sắc và nhanh chóng đến như vậy."
              }
            ],
            "signals": [
              "Rarely",
              "Seldom",
              "Never",
              "Hardly"
            ]
          },
          {
            "title": "Cụm phủ định tuyệt đối: Under no circumstances",
            "formula": "Under no circumstances + modal / trợ động từ + S + V",
            "explanation": "Tuyệt đối trong bất kỳ trường hợp nào cũng không được làm gì.",
            "examples": [
              {
                "en": "Under no circumstances should confidential patient records be disclosed to third parties.",
                "vi": "Trong bất kỳ trường hợp nào, hồ sơ bảo mật của bệnh nhân cũng không được tiết lộ cho bên thứ ba."
              }
            ]
          }
        ]
      },
      {
        "title": "2. Đảo ngữ với Cụm 'ONLY' và Đảo ngữ Đồng tình 'SO / NEITHER'",
        "description": "Cấu trúc nhấn mạnh điều kiện độc tôn và sự đồng thuận trong đối thoại thương mại.",
        "rules": [
          {
            "title": "Đảo ngữ với ONLY (Only after, Only when, Only by, Only if)",
            "formula": "Only after / Only when / Only by + Mệnh đề/Cụm từ, TRỢ ĐỘNG TỪ + S + V-inf",
            "explanation": "Lưu ý quan trọng: Đảo ngữ diễn ra ở MỆNH ĐỀ CHÍNH, mệnh đề phụ ngay sau Only giữ nguyên trật tự thông thường.",
            "examples": [
              {
                "en": "Only after conducting thorough safety trials did the pharmaceutical firm launch the drug.",
                "vi": "Chỉ sau khi tiến hành các thử nghiệm an toàn kỹ lưỡng thì công ty dược phẩm mới tung loại thuốc ra thị trường."
              },
              {
                "en": "Only by implementing automated manufacturing can we meet the surged demand.",
                "vi": "Chỉ bằng cách triển khai sản xuất tự động thì chúng tôi mới có thể đáp ứng được nhu cầu tăng vọt."
              }
            ],
            "signals": [
              "Only after",
              "Only when",
              "Only by",
              "Only if"
            ]
          },
          {
            "title": "Đảo ngữ Đồng tình: So (Khẳng định) & Neither / Nor (Phủ định)",
            "formula": "So + Trợ động từ + S (cũng vậy)  |  Neither + Trợ động từ + S (cũng không)",
            "explanation": "Dùng để đồng thuận với một phát biểu trước đó mà không cần lặp lại toàn bộ câu.",
            "examples": [
              {
                "en": "The regional branch reached its quarterly sales targets, and so did the overseas office.",
                "vi": "Chi nhánh khu vực đã đạt mục tiêu doanh số quý, và văn phòng ở nước ngoài cũng vậy."
              },
              {
                "en": "The CEO was not briefed on the incident, and neither were the division directors.",
                "vi": "Tổng giám đốc không được báo cáo vắn tắt về sự cố, và các giám đốc bộ phận cũng không."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "Rarely / Seldom / Never đứng đầu câu",
        "rule": "Đảo Trợ động từ lên trước Chủ ngữ",
        "example": "Rarely has the firm achieved such rapid revenue growth."
      },
      {
        "signal": "Under no circumstances...",
        "rule": "Tuyệt đối trong bất kỳ hoàn cảnh nào cũng không... (+ Đảo ngữ)",
        "example": "Under no circumstances should confidential files be shared."
      }
    ],
    "traps": [
      {
        "title": "Bẫy thứ tự từ trong câu đảo ngữ",
        "trapDescription": "Thí sinh hay chọn theo thứ tự xuôi S + V bình thường mà quên mất phải đưa trợ động từ (do/does/did/has/have/should) lên trước chủ ngữ.",
        "correctRule": "Never + have I... (không phải: Never I have...).",
        "badExample": "Rarely we have seen such dedication. (SAI)",
        "goodExample": "Rarely have we seen such dedication. (ĐÚNG)"
      },
      {
        "title": "Bẫy Đảo ngữ với 'Only after / Only when': Chỉ đảo ngữ ở MỆNH ĐỀ CHÍNH",
        "trapDescription": "Khi gặp 'Only after S + V', nhiều thí sinh vội vàng đảo ngữ ngay ở mệnh đề sau 'Only'. Cần nhớ: Đảo ngữ nằm ở mệnh đề chính phía sau dấu phẩy.",
        "correctRule": "Only after S + V1, Trợ động từ + S + V2. (Không đảo ở vế V1).",
        "badExample": "Only after did we inspect the facility, we signed the lease. (SAI)",
        "goodExample": "Only after we inspected the facility did we sign the lease. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "Seldom _______ the customer service department received so many commendations.",
      "options": [
        "A. has",
        "B. have",
        "C. is",
        "D. having"
      ],
      "correctIndex": 0,
      "correctOption": "A. has",
      "explanationStepByStep": [
        "Bước 1: Nhận diện từ 'Seldom' (hiếm khi - trạng từ phủ định) đứng ở đầu câu -> Áp dụng cấu trúc đảo ngữ.",
        "Bước 2: Cấu trúc: Seldom + Trợ động từ + S ('the customer service department') + V3 ('received').",
        "Bước 3: Chủ ngữ 'department' là danh từ số ít -> Trợ động từ của thì hiện tại hoàn thành phải là 'has'.",
        "Kết luận: Chọn (A) has."
      ]
    }
  },
  "collocations": {
    "tagCode": "collocations",
    "category": "words_phrases",
    "categoryVi": "Từ loại & Vị trí",
    "titleVi": "Cụm từ cố định (Collocations)",
    "taglineVi": "Bảng vàng các cụm từ cố định tự nhiên ETS thường xuyên ra đề",
    "estimatedMinutes": 8,
    "coreRule": {
      "definition": "Collocation là sự kết hợp từ thường gặp và tự nhiên trong một ngữ cảnh. Cần học cả cụm, nghĩa và ví dụ sử dụng; một danh từ có thể kết hợp với nhiều động từ khác nhau.",
      "keyFormulas": [
        "Động từ + Danh từ: meet the deadline / satisfy requirements / conduct a survey / address concerns",
        "Tính từ + Danh từ: mutual benefit / competitive price / tentative schedule / substantial growth",
        "Trạng từ + Tính từ: highly qualified / conveniently located / readily available",
        "Cụm giới từ: in compliance with / on behalf of / in accordance with"
      ],
      "deepInsight": "Học meet a deadline (kịp hạn), extend a deadline (gia hạn), miss a deadline (lỡ hạn). Chọn cụm phù hợp nghĩa câu, không chỉ ghi nhớ một cặp duy nhất."
    },
    "detailedSections": [
      {
        "title": "1. Các Cụm Động từ + Danh từ thông dụng nhất",
        "description": "Học trọn cụm để xử lý câu hỏi từ vựng trong 3 giây.",
        "rules": [
          {
            "title": "Cụm với deadline, demand, requirements, survey",
            "formula": "meet the deadline / satisfy demand / conduct a survey / address concerns",
            "explanation": "Học cụm theo nghĩa: meet a deadline = kịp hạn; extend a deadline = gia hạn; miss a deadline = lỡ hạn. Một danh từ có thể kết hợp với nhiều động từ tùy ngữ cảnh.",
            "examples": [
              {
                "en": "The development team worked overtime to meet the tight deadline.",
                "vi": "Nhóm phát triển đã làm việc thêm giờ để kịp hạn chót gấp gáp."
              },
              {
                "en": "We will conduct a comprehensive survey to gather user feedback.",
                "vi": "Chúng tôi sẽ tiến hành một cuộc khảo sát toàn diện để thu thập phản hồi của người dùng."
              }
            ],
            "signals": [
              "meet the deadline",
              "conduct a survey",
              "address concerns",
              "exceed expectations"
            ]
          }
        ]
      },
      {
        "title": "2. Cụm Trạng từ + Tính từ & Cụm Giới từ cố định",
        "description": "Các cụm từ cố định kiểm tra độ nhạy ngôn ngữ của thí sinh.",
        "rules": [
          {
            "title": "Trạng từ + Tính từ thông dụng",
            "formula": "conveniently located / highly qualified / readily available / strictly prohibited",
            "explanation": "Thường miêu tả vị trí khách sạn/chi nhánh hoặc bằng cấp của ứng viên.",
            "examples": [
              {
                "en": "The newly opened conference hotel is conveniently located near the subway station.",
                "vi": "Khách sạn hội nghị mới khai trương tọa lạc ở vị trí rất thuận tiện gần ga tàu điện ngầm."
              }
            ]
          },
          {
            "title": "Cụm Giới từ cố định",
            "formula": "in compliance with (tuân thủ) / on behalf of (thay mặt) / in accordance with (phù hợp với)",
            "explanation": "Thường xuất hiện trong các thông báo pháp lý và thư từ kinh doanh.",
            "examples": [
              {
                "en": "The plant operates in strict compliance with federal environmental regulations.",
                "vi": "Nhà máy hoạt động tuân thủ nghiêm ngặt các quy định môi trường của liên bang."
              }
            ]
          }
        ]
      },
      {
        "title": "3. Cụm Động từ Thương mại (Business Phrasal Verbs)",
        "description": "Các cụm động từ thường gặp nhất trong trao đổi công việc, lịch trình và đàm phán hợp đồng.",
        "rules": [
          {
            "title": "Các Cụm Động từ cốt lõi trong đề thi TOEIC",
            "formula": "call off (hủy) / put off (hoãn) / carry out (tiến hành) / set up (thiết lập) / turn down (từ chối)",
            "explanation": "Nắm vững nghĩa của từng tiểu từ (in, out, off, up, down) kết hợp với động từ gốc.",
            "examples": [
              {
                "en": "Management decided to call off the quarterly shareholder reception due to severe weather.",
                "vi": "Ban quản lý đã quyết định hủy bỏ buổi đón tiếp cổ đông quý do thời tiết xấu (call off = cancel)."
              },
              {
                "en": "The technical crew will carry out routine network maintenance over the weekend.",
                "vi": "Đội ngũ kỹ thuật sẽ tiến hành bảo trì mạng định kỳ vào cuối tuần (carry out = conduct)."
              },
              {
                "en": "The candidate turned down the initial employment offer in hopes of negotiating better benefits.",
                "vi": "Ứng viên đã từ chối lời mời làm việc ban đầu với hy vọng thương lượng chế độ đãi ngộ tốt hơn (turn down = reject)."
              }
            ],
            "signals": [
              "call off",
              "put off",
              "carry out",
              "set up",
              "look forward to",
              "take over",
              "turn down"
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "meet the _______",
        "rule": "deadline (hạn chót) / demand (nhu cầu) / requirements (yêu cầu)",
        "example": "The team worked overtime to meet the tight deadline."
      },
      {
        "signal": "conduct a _______",
        "rule": "survey (khảo sát) / study (nghiên cứu) / inspection (thanh tra)",
        "example": "Management decided to conduct an employee survey."
      },
      {
        "signal": "conveniently _______",
        "rule": "located / situated (tọa lạc ở vị trí thuận tiện)",
        "example": "The new branch is conveniently located near the subway."
      },
      {
        "signal": "in compliance with",
        "rule": "tuân thủ theo quy định / tiêu chuẩn",
        "example": "The factory operates in compliance with safety standards."
      }
    ],
    "traps": [
      {
        "title": "Bẫy dịch nghĩa đen từ tiếng Việt sang tiếng Anh",
        "trapDescription": "Thí sinh người Việt hay dịch 'gặp hạn chót' bằng 'see deadline' hoặc 'chạy kịp hạn' bằng 'run deadline'. Trong tiếng Anh chuẩn bắt buộc là 'meet the deadline'.",
        "correctRule": "meet the deadline / satisfy standards.",
        "badExample": "We must see the deadline. (SAI)",
        "goodExample": "We must meet the deadline. (ĐÚNG)"
      },
      {
        "title": "Bẫy Phrasal Verbs: 'Call off' (Hủy vĩnh viễn) vs 'Put off' (Tạm hoãn)",
        "trapDescription": "Thí sinh hay nhầm lẫn giữa 'call off' (cancel - hủy bỏ hoàn toàn) và 'put off' (postpone - hoãn sang ngày khác). Đề thi TOEIC thường cho cả hai từ này trong 4 phương án.",
        "correctRule": "Dời sang ngày khác: put off / postpone. Hủy hoàn toàn: call off / cancel.",
        "badExample": "We called off the meeting until next Tuesday. (SAI vì có until next Tuesday chứng tỏ là hoãn)",
        "goodExample": "We put off the meeting until next Tuesday. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The marketing research team will _______ an extensive survey to assess consumer preferences.",
      "options": [
        "A. conduct",
        "B. behave",
        "C. proceed",
        "D. act"
      ],
      "correctIndex": 0,
      "correctOption": "A. conduct",
      "explanationStepByStep": [
        "Bước 1: Quan sát tân ngữ sau chỗ trống: 'an extensive survey' (một cuộc khảo sát diện rộng).",
        "Bước 2: Cụm từ cố định tự nhiên: 'conduct a survey' có nghĩa là tiến hành một cuộc khảo sát.",
        "Bước 3: Các từ khác: behave (cư xử), proceed (tiếp tục, nội động từ), act (hành động) không đi trực tiếp với tân ngữ survey.",
        "Kết luận: Chọn (A) conduct."
      ]
    }
  },
  "parallel_structure": {
    "tagCode": "parallel_structure",
    "category": "structures",
    "categoryVi": "Cấu trúc & Liên kết",
    "titleVi": "Cấu trúc song hành (Parallelism)",
    "taglineVi": "Quy tắc đồng dạng giữa các vế nối bởi liên từ kết hợp",
    "estimatedMinutes": 7,
    "coreRule": {
      "definition": "Cấu trúc song hành tổ chức các thành phần có chức năng ngữ pháp tương ứng. Các thành phần nối bằng and, or hoặc liên từ tương quan cần nhất quán về cấu trúc và ý nghĩa.",
      "keyFormulas": [
        "A and/or/but B: Nếu A là Danh từ thì B phải là Danh từ; A là V-ing thì B là V-ing",
        "Both A and B / Either A or B / Neither A nor B: A và B phải hoàn toàn đồng dạng",
        "Not only A but also B: Đồng dạng về mặt cấu trúc ngữ pháp"
      ],
      "deepInsight": "Xác định các đơn vị thực sự được nối với nhau. Ví dụ can read, write and speak; enjoy reading, writing and speaking. Không đòi hỏi các từ có hậu tố giống nhau nếu chúng giữ chức năng tương ứng."
    },
    "detailedSections": [
      {
        "title": "1. Song hành với Liên từ kết hợp (And, Or, But)",
        "description": "Các thành phần nối với nhau phải đồng đẳng về mặt từ loại và cấu trúc.",
        "rules": [
          {
            "title": "Chuỗi liệt kê đồng dạng",
            "formula": "Noun, Noun, and NOUN  |  Adj, Adj, and ADJECTIVE  |  V-ing, V-ing, and V-ING",
            "explanation": "Nếu hai vế đầu là tính từ thì vế thứ ba cũng bắt buộc là tính từ.",
            "examples": [
              {
                "en": "The candidate's presentation was clear, concise, and persuasive.",
                "vi": "Bài thuyết trình của ứng viên rất rõ ràng, súc tích và có sức thuyết phục."
              },
              {
                "en": "Her responsibilities include drafting contracts, negotiating terms, and managing client accounts.",
                "vi": "Trách nhiệm của cô ấy bao gồm soạn thảo hợp đồng, đàm phán điều khoản và quản lý tài khoản khách hàng."
              }
            ],
            "signals": [
              "and",
              "or",
              "but"
            ],
            "tip": "Nhìn từ trước 'and' là dạng gì (V-ing hay Adj), chọn đáp án cùng dạng đó."
          }
        ]
      },
      {
        "title": "2. Song hành với Liên từ tương quan (Correlative Conjunctions)",
        "description": "Các cặp liên từ luôn đi đôi với nhau.",
        "rules": [
          {
            "title": "Cặp liên từ tương quan chuẩn",
            "formula": "Both A and B  |  Not only A but also B  |  Either A or B  |  Neither A nor B",
            "explanation": "Thành phần sau A và sau B phải hoàn toàn cùng dạng ngữ pháp.",
            "examples": [
              {
                "en": "The initiative aimed both to expand market share and to enhance brand loyalty.",
                "vi": "Sáng kiến này nhằm vừa mở rộng thị phần vừa nâng cao lòng trung thành với thương hiệu."
              }
            ],
            "signals": [
              "both... and",
              "not only... but also",
              "either... or",
              "neither... nor"
            ]
          }
        ]
      },
      {
        "title": "3. Song hành với Cặp So sánh & Cấu trúc Lựa chọn",
        "description": "Quy tắc đồng dạng trong các cấu trúc bày tỏ sự ưa thích và so sánh ngang hàng.",
        "rules": [
          {
            "title": "Prefer doing X to doing Y & Would rather do X than do Y",
            "formula": "prefer + V-ing + TO + V-ing  |  would rather + V-inf + THAN + V-inf",
            "explanation": "Hai vế so sánh sự ưa thích bắt buộc phải cùng chung một dạng thức ngữ pháp.",
            "examples": [
              {
                "en": "Many modern professionals prefer working remotely to commuting long distances daily.",
                "vi": "Nhiều chuyên gia hiện đại thích làm việc từ xa hơn là phải di chuyển quãng đường xa mỗi ngày."
              },
              {
                "en": "The board would rather invest in automated tools than hire temporary personnel.",
                "vi": "Hội đồng quản trị thà đầu tư vào công cụ tự động còn hơn là thuê nhân sự tạm thời."
              }
            ]
          }
        ]
      }
    ],
    "cheatSheet": [
      {
        "signal": "V-ing, V-ing, and _______",
        "rule": "Bắt buộc điền V-ing để đồng dạng cấu trúc",
        "example": "The duties include drafting reports, filing invoices, and answering inquiries."
      },
      {
        "signal": "Both Adj and _______",
        "rule": "Bắt buộc điền Tính từ (Adj)",
        "example": "The software is both reliable and user-friendly."
      }
    ],
    "traps": [
      {
        "title": "Bẫy lệch dạng từ loại giữa hai vế của liên từ",
        "trapDescription": "Ví dụ trước 'and' là tính từ nhưng đáp án lại chọn danh từ hoặc trạng từ.",
        "correctRule": "A và B phải đồng đẳng từ loại.",
        "badExample": "The campaign was creative and successfully. (SAI: Adj and Adv)",
        "goodExample": "The campaign was creative and successful. (ĐÚNG: Adj and Adj)"
      },
      {
        "title": "Bẫy Cấu trúc Song hành với 'Prefer... to...' vs 'Would rather... than...'",
        "trapDescription": "Thí sinh hay viết 'prefer doing X than doing Y' hoặc 'prefer to do X than do Y'. Trong tiếng Anh chuẩn: 'prefer V-ing TO V-ing'.",
        "correctRule": "prefer + V-ing + TO + V-ing  VS  would rather + V-inf + THAN + V-inf.",
        "badExample": "She prefers designing interfaces than writing backend code. (SAI)",
        "goodExample": "She prefers designing interfaces to writing backend code. (ĐÚNG)"
      }
    ],
    "workedExample": {
      "questionStem": "The human resources manager is looking for someone who is organized, reliable, and _______.",
      "options": [
        "A. enthusiast",
        "B. enthusiastic",
        "C. enthusiasm",
        "D. enthusiastically"
      ],
      "correctIndex": 1,
      "correctOption": "B. enthusiastic",
      "explanationStepByStep": [
        "Bước 1: Nhìn chuỗi liệt kê nối bởi liên từ 'and': 'organized' (tính từ), 'reliable' (tính từ), and _______.",
        "Bước 2: Theo quy tắc cấu trúc song hành (Parallelism), chỗ trống sau 'and' bắt buộc phải là một TÍNH TỪ.",
        "Bước 3: Nhận diện từ loại: (A) enthusiast: danh từ chỉ người; (B) enthusiastic: tính từ đuôi -ic; (C) enthusiasm: danh từ; (D) enthusiastically: trạng từ.",
        "Kết luận: Chọn (B) enthusiastic."
      ]
    }
  }
};

export const GRAMMAR_LESSONS: Record<string, GrammarLesson> =
  enrichGrammarLessonsWithExtraExamples(BASE_GRAMMAR_LESSONS);

/**
 * Trả về danh sách tất cả các bài học ngữ pháp sẵn sàng
 */
export function getAllGrammarLessons(): GrammarLesson[] {
  return Object.values(GRAMMAR_LESSONS);
}

/**
 * Trả về bản tóm tắt gọn nhẹ của 16 chủ điểm ngữ pháp phục vụ render SSR trang /learn
 * (tránh truyền toàn bộ nội dung chi tiết 200KB xuống client bundle).
 */
export function getGrammarLessonSummaries(): GrammarLessonSummary[] {
  return Object.values(GRAMMAR_LESSONS).map((lesson) => ({
    tagCode: lesson.tagCode,
    category: lesson.category,
    categoryVi: lesson.categoryVi,
    titleVi: lesson.titleVi,
    taglineVi: lesson.taglineVi,
    estimatedMinutes: lesson.estimatedMinutes,
    coreDefinition: lesson.coreRule.definition,
    cheatSheetCount: lesson.cheatSheet.length,
    trapsCount: lesson.traps.length,
    microSummary: summarizeLessonModules(lesson),
  }));
}

/**
 * Lấy chi tiết bài học theo tagCode chuẩn
 */
export function getGrammarLessonByCode(tagCode: string): GrammarLesson | null {
  return GRAMMAR_LESSONS[tagCode] || null;
}

/**
 * Lấy danh sách bài học theo nhóm danh mục
 */
export function getGrammarLessonsByCategory(
  category: GrammarLesson["category"]
): GrammarLesson[] {
  return Object.values(GRAMMAR_LESSONS).filter((l) => l.category === category);
}

/**
 * Kiểm tra xem một tagCode đã có nội dung bài học chi tiết hay chưa
 */
export function hasGrammarLesson(tagCode: string): boolean {
  return tagCode in GRAMMAR_LESSONS;
}

export interface LessonMicroModule {
  index: number;
  partNumber: number;
  titleVi: string;
  shortTitleVi: string;
  estimatedMinutes: number;
  kind:
    | "tenses_present"
    | "tenses_past"
    | "tenses_future"
    | "tenses_sequence"
    | "section"
    | "summary_practice";
  section?: DetailedTopicSection;
  tensesGroup?: "present" | "past" | "future" | "sequence";
  exercises: LessonPracticeExercise[];
}

export interface LessonMicroSummary {
  moduleCount: number;
  exerciseCount: number;
  moduleTitles: string[];
}

function stripLeadingSectionNumber(title: string): string {
  return title.replace(/^\d+\.\s*/, "").trim();
}

function toShortModuleTitle(title: string): string {
  const cleaned = stripLeadingSectionNumber(title).split(":")[0]?.trim() || title;
  if (cleaned.length <= 36) return cleaned;
  return cleaned.slice(0, 34).trim() + "…";
}

function workedExampleToExercise(
  lesson: GrammarLesson,
  moduleIndex: number
): LessonPracticeExercise {
  const idx = lesson.workedExample.correctIndex;
  const safeCorrectIndex = (idx >= 0 && idx <= 3 ? idx : 0) as 0 | 1 | 2 | 3;
  return {
    id: `${lesson.tagCode}-worked-example`,
    moduleIndex,
    skillFocus: "Câu hỏi tổng hợp chuẩn TOEIC Part 5",
    questionStem: lesson.workedExample.questionStem,
    options: lesson.workedExample.options,
    correctIndex: safeCorrectIndex,
    explanationStepByStep: lesson.workedExample.explanationStepByStep,
  };
}

/**
 * Chia nhỏ một bài học ngữ pháp thành các Học phần ngắn (2–4 phút/phần),
 * mỗi học phần gắn kèm bài tập thực hành áp dụng ngay tại chỗ.
 */
export function buildLessonMicroModules(
  lesson: GrammarLesson
): LessonMicroModule[] {
  const allExercises = getLessonPracticeExercises(lesson.tagCode);

  if (lesson.tensesDetail) {
    const tenseModules: Array<{
      titleVi: string;
      shortTitleVi: string;
      estimatedMinutes: number;
      kind: LessonMicroModule["kind"];
      tensesGroup?: LessonMicroModule["tensesGroup"];
    }> = [
      {
        titleVi: "Nhóm thì Hiện tại & Cách phân biệt",
        shortTitleVi: "Thì Hiện tại (4)",
        estimatedMinutes: 3,
        kind: "tenses_present",
        tensesGroup: "present",
      },
      {
        titleVi: "Nhóm thì Quá khứ & Cách phân biệt",
        shortTitleVi: "Thì Quá khứ (4)",
        estimatedMinutes: 3,
        kind: "tenses_past",
        tensesGroup: "past",
      },
      {
        titleVi: "Nhóm thì Tương lai & Dự định",
        shortTitleVi: "Thì Tương lai (5)",
        estimatedMinutes: 2,
        kind: "tenses_future",
        tensesGroup: "future",
      },
      {
        titleVi: "Phối hợp thì & Used to",
        shortTitleVi: "Phối hợp thì",
        estimatedMinutes: 2,
        kind: "tenses_sequence",
        tensesGroup: "sequence",
      },
      {
        titleVi: "Mẹo 5 giây, Bẫy ETS & Tổng hợp thực chiến",
        shortTitleVi: "Mẹo, Bẫy & Tổng hợp",
        estimatedMinutes: 2,
        kind: "summary_practice",
      },
    ];

    return tenseModules.map((mod, idx) => {
      const modExercises = allExercises.filter((ex) => ex.moduleIndex === idx);
      if (mod.kind === "summary_practice") {
        modExercises.push(workedExampleToExercise(lesson, idx));
      }
      return {
        index: idx,
        partNumber: idx + 1,
        titleVi: mod.titleVi,
        shortTitleVi: mod.shortTitleVi,
        estimatedMinutes: mod.estimatedMinutes,
        kind: mod.kind,
        tensesGroup: mod.tensesGroup,
        exercises: modExercises,
      };
    });
  }

  const sections = lesson.detailedSections ?? [];
  const totalCount = sections.length + 1;
  const perPartMinutes = Math.max(
    2,
    Math.round(lesson.estimatedMinutes / totalCount)
  );

  const sectionModules: LessonMicroModule[] = sections.map((sec, idx) => {
    const cleanTitle = stripLeadingSectionNumber(sec.title);
    return {
      index: idx,
      partNumber: idx + 1,
      titleVi: cleanTitle,
      shortTitleVi: toShortModuleTitle(cleanTitle),
      estimatedMinutes: perPartMinutes,
      kind: "section",
      section: sec,
      exercises: allExercises.filter((ex) => ex.moduleIndex === idx),
    };
  });

  const summaryIdx = sections.length;
  const summaryExercises = [
    ...allExercises.filter((ex) => ex.moduleIndex >= summaryIdx),
    workedExampleToExercise(lesson, summaryIdx),
  ];

  sectionModules.push({
    index: summaryIdx,
    partNumber: summaryIdx + 1,
    titleVi: "Mẹo 5 giây, Bẫy ETS & Tổng hợp thực chiến",
    shortTitleVi: "Mẹo, Bẫy & Tổng hợp",
    estimatedMinutes: 2,
    kind: "summary_practice",
    exercises: summaryExercises,
  });

  return sectionModules;
}

function summarizeLessonModules(lesson: GrammarLesson): LessonMicroSummary {
  const modules = buildLessonMicroModules(lesson);
  const exerciseCount = modules.reduce(
    (sum, mod) => sum + mod.exercises.length,
    0
  );
  return {
    moduleCount: modules.length,
    exerciseCount,
    moduleTitles: modules.map((m) => m.shortTitleVi),
  };
}

/**
 * Tóm tắt nhanh số học phần nhỏ & tổng số bài tập áp dụng của một chủ điểm.
 */
export function getLessonMicroSummary(tagCode: string): LessonMicroSummary {
  const lesson = getGrammarLessonByCode(tagCode);
  if (!lesson) {
    return { moduleCount: 0, exerciseCount: 0, moduleTitles: [] };
  }
  return summarizeLessonModules(lesson);
}
