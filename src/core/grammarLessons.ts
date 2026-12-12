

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
  structure?: string;
  contrast?: string;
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
    "taglineVi": "12 mẫu thì, 7 cặp đối chiếu và các cách nối hai sự việc trong một câu.",
    "estimatedMinutes": 12,
    "coreRule": {
      "definition": "Trong giáo trình này, 12 mẫu thì được tổ chức theo mốc thời gian và cách nhìn hành động (đơn, tiếp diễn, hoàn thành, hoàn thành tiếp diễn). Mốc tham chiếu, nghĩa của động từ và ngữ cảnh cùng quyết định cách dùng; không phải mỗi từ chỉ thời gian chỉ ứng với một thì.",
      "keyFormulas": [
        "Hiện tại có thể kể thói quen, trạng thái hoặc điều đang diễn ra.",
        "Quá khứ có thể kể trọn sự việc hoặc nhìn vào lúc việc còn đang diễn ra.",
        "Tương lai có nhiều cách diễn đạt. Xét dự đoán, ý định, lịch trình và cuộc hẹn.",
        "Dạng hoàn thành nhìn lại từ một mốc để nói về kết quả, trải nghiệm hoặc quãng thời gian."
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
              "explanation": "Dùng khi nói về sự thật hoặc quy luật nói chung, không chỉ một sự kiện đang xảy ra lúc nói.",
              "exampleEn": "Water boils at 100 degrees Celsius and freezes at 0 degrees.",
              "exampleVi": "Ở áp suất khí quyển tiêu chuẩn, nước sôi ở 100 độ C và đóng băng ở 0 độ C."
            },
            {
              "context": "Thói quen sinh hoạt & hành động lặp đi lặp lại",
              "explanation": "Dùng khi nói một việc thường được làm lặp lại. Ví dụ này nói về thói quen chạy bộ mỗi sáng, không khẳng định Sarah đang chạy ngay bây giờ.",
              "exampleEn": "Sarah jogs in the central park every morning before having breakfast.",
              "exampleVi": "Sarah chạy bộ ở công viên trung tâm mỗi buổi sáng trước khi ăn sáng."
            },
            {
              "context": "Lịch trình tàu xe, máy bay, thời gian biểu cố định",
              "explanation": "Hiện tại đơn có thể nói về một sự kiện tương lai khi nó nằm trong thời gian biểu đã định. Chuyến tàu khởi hành ngày mai nhưng giờ khởi hành thuộc lịch tàu.",
              "exampleEn": "The express train to Chicago departs at 8:30 AM tomorrow.",
              "exampleVi": "Chuyến tàu tốc hành đi Chicago khởi hành lúc 8:30 sáng ngày mai."
            },
            {
              "context": "Trạng thái, nhận thức & cảm xúc ở hiện tại",
              "explanation": "Dùng khi nói về trạng thái, suy nghĩ, nhu cầu hoặc thông tin đúng ở hiện tại. Không nhất thiết có một hành động lặp lại.",
              "exampleEn": "The public library offers free Internet access to all registered members.",
              "exampleVi": "Thư viện công cộng cung cấp truy cập Internet miễn phí cho tất cả các hội viên đã đăng ký."
            },
            {
              "context": "Lời hứa, đề nghị hoặc xin lỗi",
              "explanation": "Một số động từ ở hiện tại đơn thực hiện hành động ngay khi ta nói, như khi hứa hoặc xin lỗi.",
              "exampleEn": "I promise to send the report today.",
              "exampleVi": "Tôi hứa sẽ gửi báo cáo hôm nay."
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
          "toeicTip": "Hỏi câu đang nói về thói quen, sự thật, trạng thái hay lịch trình. Usually và every day là gợi ý, không tự quyết định đáp án. Kiểm tra chủ ngữ và dạng động từ."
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
              "context": "Cuộc hẹn đã thu xếp",
              "explanation": "Hai bên đã hẹn ăn tối. Ta dùng dạng tiếp diễn để nói về sắp xếp ấy, dù bữa tối còn ở phía trước.",
              "exampleEn": "We are having dinner with our college friends at an Italian restaurant tonight.",
              "exampleVi": "Tối nay chúng tôi sẽ đi ăn tối với những người bạn đại học tại một nhà hàng Ý."
            },
            {
              "context": "Xu hướng phát triển, sự biến đổi trong xã hội",
              "explanation": "Miêu tả xu hướng mới hoặc sự thay đổi đang diễn ra trong cuộc sống hiện đại.",
              "exampleEn": "More and more consumers are buying groceries through smartphone apps these days.",
              "exampleVi": "Ngày càng có nhiều người tiêu dùng mua hàng tạp hóa qua ứng dụng điện thoại dạo gần đây."
            },
            {
              "context": "Một việc đang làm dở trong giai đoạn này",
              "explanation": "Lan đang nghỉ trưa. Báo cáo vẫn là việc cô đang làm trong tuần, dù lúc nói cô không ngồi viết.",
              "exampleEn": "Lan is writing the annual report this week.",
              "exampleVi": "Tuần này Lan đang viết báo cáo năm."
            },
            {
              "context": "Một thay đổi tạm thời",
              "explanation": "Bình thường tôi làm ở trụ sở. Trong đợt sửa văn phòng, nơi làm việc của tôi tạm thay đổi.",
              "exampleEn": "I am working from home while the office is under repair.",
              "exampleVi": "Tôi tạm làm việc ở nhà trong khi văn phòng được sửa."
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
          "stativeVerbNote": "Khi diễn tả trạng thái, nhận thức, cảm xúc hoặc sở hữu, các động từ như know, understand, prefer, belong to thường không dùng ở tiếp diễn. Một số động từ có thể dùng tiếp diễn khi mang nghĩa hành động, chẳng hạn think khi có nghĩa là đang cân nhắc.",
          "toeicTip": "Now và currently là gợi ý thời gian, không quyết định thì. Hãy xét nghĩa: I need help now (trạng thái) và I am checking the report now (hành động đang diễn ra)."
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
              "context": "Một trạng thái kéo dài đến nay",
              "explanation": "Emma bắt đầu sống ở đây hơn tám năm trước và hiện vẫn sống ở đây. Độ dài được tính đến lúc nói.",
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
              "context": "Việc đã xong có kết quả ngay bây giờ",
              "explanation": "Kiện hàng vừa được giao nên bây giờ người nhận có thể xuống quầy lấy. Trọng tâm là kết quả hiện tại.",
              "exampleEn": "The delivery courier has just dropped off the package at the front desk.",
              "exampleVi": "Người giao hàng vừa mới gửi kiện hàng tại bàn lễ tân."
            },
            {
              "context": "Đếm kết quả trong khoảng thời gian còn mở",
              "explanation": "Tuần này chưa hết. Ta đếm số hợp đồng đã ký tính đến lúc nói, số này vẫn có thể tăng.",
              "exampleEn": "We have signed four contracts so far this week.",
              "exampleVi": "Tính đến giờ, tuần này chúng tôi đã ký bốn hợp đồng."
            },
            {
              "context": "Trạng thái với một mốc bắt đầu",
              "explanation": "Tôi biết người này từ tháng Năm và đến giờ vẫn biết. Với nghĩa quen biết, dùng dạng hoàn thành đơn để nói về độ dài.",
              "exampleEn": "I have known our supplier since May.",
              "exampleVi": "Tôi quen nhà cung cấp của chúng tôi từ tháng Năm đến nay."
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
          "toeicTip": "Since và for giúp xác định mốc bắt đầu hoặc độ dài. Xét câu nói về khoảng thời gian đến hiện tại hay một mốc khác; có thể dùng hoàn thành đơn hoặc tiếp diễn tùy nghĩa."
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
              "context": "Tập trung vào thời gian dành cho hoạt động",
              "explanation": "Ta quan tâm Lucas đã tập bao lâu. Cậu có thể nghỉ giữa các lượt tập. Câu không cho biết đã tập xong bao nhiêu bài.",
              "exampleEn": "Lucas has been practicing the guitar all afternoon for the upcoming school concert.",
              "exampleVi": "Lucas đã tập đàn ghi-ta suốt cả buổi chiều cho buổi hòa nhạc sắp tới của trường."
            }
          ],
          "signals": [
            "all day",
            "all morning",
            "all afternoon",
            "for hours",
            "since morning"
          ],
          "toeicTip": "All morning hay for two hours gợi ý độ dài. Hãy xét quá trình có liên hệ tới hiện tại, không chỉ dựa vào từ chỉ thời gian."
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
              "context": "Kể lại một việc trong quá khứ",
              "explanation": "Việc đặt vé thuộc một thời điểm đã qua. Thời điểm có thể nêu rõ hoặc đã biết qua câu chuyện.",
              "exampleEn": "We booked our flight tickets to London two days ago.",
              "exampleVi": "Chúng tôi đã đặt vé máy bay đi Luân Đôn cách đây hai ngày."
            },
            {
              "context": "Chuỗi hành động liên tiếp đã diễn ra trong quá khứ",
              "explanation": "Kể lại một chuỗi việc đã xảy ra nối tiếp nhau theo trình tự thời gian.",
              "exampleEn": "Daniel finished his homework, packed his backpack, and walked to the bus stop.",
              "exampleVi": "Daniel làm xong bài tập về nhà, xếp ba lô rồi đi bộ ra trạm xe buýt."
            },
            {
              "context": "Miêu tả trạng thái trong quá khứ",
              "explanation": "Hôm qua là khung thời gian. Phòng họp ở trạng thái trống, nên dùng was trực tiếp, không cần did.",
              "exampleEn": "The meeting room was empty yesterday.",
              "exampleVi": "Hôm qua phòng họp trống."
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
          "toeicTip": "Động từ thường có thể đổi dạng, như send → sent. Khi đã có did hoặc didn’t, dùng nguyên mẫu. Với be, dùng was hoặc were và đảo lên đầu khi hỏi."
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
              "explanation": "Mốc quá khứ có thể được nêu rõ hoặc hiểu từ ngữ cảnh. Hành động đang diễn ra quanh mốc ấy.",
              "exampleEn": "At 8:00 PM yesterday, our family was watching a comedy film together.",
              "exampleVi": "Lúc 8:00 tối hôm qua, gia đình chúng tôi đang cùng nhau xem một bộ phim hài."
            },
            {
              "context": "Một việc làm nền cho sự kiện khác",
              "explanation": "Trời bắt đầu mưa khi cô ấy đang đi bộ. Câu không cho biết cô ấy có dừng đi hay không.",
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
          "toeicTip": "Thử dừng câu chuyện tại một mốc. Điều gì đang diễn ra lúc đó? Cả when lẫn while có thể nối các sự việc khác nhau. Hãy đọc cả hai vế."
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
              "context": "Nhìn lại từ một mốc quá khứ",
              "explanation": "Khi chúng tôi tới, phim đã bắt đầu. Quá khứ hoàn thành làm rõ chuyện xảy ra trước mốc đến rạp, dù vế này đứng sau trong câu.",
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
          "toeicTip": "Hãy tìm mốc nhìn lại. Khi kể tuần tự, có thể dùng hai động từ quá khứ đơn. Với before, thứ tự thường đã rõ. Dùng had + V3 để nhấn mạnh việc đã xong trước mốc."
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
              "context": "Dấu vết tại mốc quá khứ",
              "explanation": "Lúc về đến nhà Tom rất mệt. Quá trình làm việc trước đó giải thích vì sao lúc ấy anh kiệt sức.",
              "exampleEn": "Tom was completely exhausted when he got home because he had been working hard all day.",
              "exampleVi": "Tom đã kiệt sức khi về đến nhà vì anh ấy đã làm việc cật lực suốt cả ngày."
            },
            {
              "context": "Đo độ dài đến một mốc đã qua",
              "explanation": "Lúc quản lý đến, cuộc thảo luận đã kéo dài hơn một giờ. Ta chưa biết cuộc họp có dừng lại lúc ấy hay không.",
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
          "stativeVerbNote": "Khi nói về trạng thái quen biết, thường dùng had known, kể cả khi câu nêu số năm.",
          "toeicTip": "Tìm điều cần giải thích tại mốc quá khứ. Nếu đó là hệ quả của một quá trình, cân nhắc had been + V-ing. Riêng for chỉ cho biết độ dài."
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
              "context": "Vừa quyết định giúp ai đó",
              "explanation": "Nhìn thấy người kia mang túi nặng, người nói lập tức nhận giúp. Trong hội thoại, I will thường rút gọn thành I’ll.",
              "exampleEn": "Don't worry about those heavy bags; I will carry them upstairs for you.",
              "exampleVi": "Đừng lo về những chiếc túi nặng đó, tôi sẽ xách chúng lên lầu giúp bạn."
            },
            {
              "context": "Thông báo một sự kiện dự kiến",
              "explanation": "Đơn vị vận hành thông báo ngày mở cửa. Nếu đọc lịch chính thức, ta cũng có thể dùng hiện tại đơn.",
              "exampleEn": "The newly renovated sports center will open to the community next Monday.",
              "exampleVi": "Trung tâm thể thao mới được tân trang sẽ mở cửa phục vụ người dân vào thứ Hai tới."
            },
            {
              "context": "Dự đoán theo nhận định",
              "explanation": "Đây là đánh giá của người nói về nhu cầu trong tương lai. Người nói chưa xác nhận kết quả.",
              "exampleEn": "I think demand will rise next quarter.",
              "exampleVi": "Tôi nghĩ nhu cầu sẽ tăng trong quý tới."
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
          "toeicTip": "Soon và shortly gợi ý thời gian gần. Xét nghĩa dự đoán, quyết định hoặc dự định trước khi chọn cấu trúc."
        },
        {
          "id": "near_future",
          "nameVi": "Dự định và dự đoán (be going to)",
          "nameEn": "Be going to",
          "group": "future",
          "groupVi": "Nhóm Tương Lai",
          "formula": {
            "affirmative": "S + am/is/are + going to + V-inf",
            "negative": "S + am/is/are + not + going to + V-inf",
            "question": "Am/Is/Are + S + going to + V-inf?"
          },
          "usages": [
            {
              "context": "Dự định có từ trước",
              "explanation": "Người nói đã quyết định đi thăm ông bà. Chưa rõ họ đã hẹn giờ hay đặt vé chưa. Dự định này cũng có thể ở tương lai xa.",
              "exampleEn": "We are going to visit our grandparents in the countryside this weekend.",
              "exampleVi": "Chúng tôi dự định sẽ về thăm ông bà ở quê vào cuối tuần này."
            },
            {
              "context": "Dự đoán tương lai có căn cứ hoặc dấu hiệu trực quan ở hiện tại",
              "explanation": "Có hiện tượng quan sát được ngay trước mắt chỉ ra sự việc sắp xảy ra.",
              "exampleEn": "Look at those dark clouds in the sky; it is going to rain very soon.",
              "exampleVi": "Hãy nhìn những đám mây đen kịt trên bầu trời kìa; trời sắp sửa mưa rồi."
            },
            {
              "context": "Dự định dài hạn",
              "explanation": "Ban lãnh đạo đã chọn hướng phát triển cho vài năm tới. Khoảng cách đến ngày thực hiện không quyết định cấu trúc.",
              "exampleEn": "We are going to open a second office in three years.",
              "exampleVi": "Chúng tôi dự định mở văn phòng thứ hai sau ba năm nữa."
            }
          ],
          "signals": [
            "already decided",
            "in advance",
            "evidence in present",
            "look at that"
          ],
          "toeicTip": "Will và be going to đều có thể dự đoán. Dùng be going to để hướng sự chú ý vào bằng chứng hiện có hoặc dự định từ trước. Không có giới hạn thời gian gần hay xa."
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
          "toeicTip": "At this time tomorrow gợi ý mốc tương lai. Nếu câu đặt người nghe vào giữa hoạt động tại mốc đó, dùng will be + V-ing."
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
              "context": "Kết quả dự kiến khi đến hạn",
              "explanation": "Hãy hình dung lúc học kỳ kết thúc. Khi nhìn lại từ mốc đó, các dự án dự kiến đã xong, sớm hơn hoặc đúng hạn.",
              "exampleEn": "By the end of this semester, students will have completed all their course projects.",
              "exampleVi": "Trước khi kết thúc học kỳ này, các sinh viên sẽ hoàn thành xong tất cả các dự án môn học."
            },
            {
              "context": "Dùng một sự kiện làm mốc",
              "explanation": "Tàu đến là mốc tương lai. Trong vế chỉ thời gian dùng arrives. Vế chính cho biết phòng dự kiến đã sẵn sàng khi ấy.",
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
          "toeicTip": "By Friday có thể chỉ hạn chót với nhiều cấu trúc. Chọn will have + V3 khi người nói nhìn từ mốc tương lai về việc đã hoàn tất."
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
              "context": "Đo một quá trình từ mốc tương lai",
              "explanation": "Hình dung đã đến cuối năm. Nhìn lại từ đó, ông Henderson sẽ quản lý đội này được mười năm, kể cả những ngày nghỉ.",
              "exampleEn": "By the end of this year, Mr. Henderson will have been managing the regional sales team for a full decade.",
              "exampleVi": "Tính đến cuối năm nay, ông Henderson sẽ có tròn 10 năm quản lý đội ngũ kinh doanh khu vực."
            }
          ],
          "signals": [
            "by the end of ... for ...",
            "by next month ... for 5 years",
            "by the time + S + V(hiện tại) ... for"
          ],
          "toeicTip": "Hãy hỏi hoạt động sẽ kéo dài bao lâu tính đến lúc đó. For chỉ đo độ dài. Với trạng thái, có thể dùng will have known thay vì dạng tiếp diễn."
        }
      ],
      "tenseComparisons": [
        {
          "id": "pres_cont_vs_pres_simp",
          "title": "Lịch thường lệ hay thay đổi tạm thời?",
          "pair": [
            "Present Continuous (I am doing)",
            "Present Simple (I do)"
          ],
          "murphyUnit": "English Grammar in Use — Unit 3 & 4",
          "explanation": "Cùng một người, cùng một quầy lễ tân. Hãy đổi phạm vi thời gian.",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Tuần này",
              "tenseB": "Mỗi thứ Hai"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Tuần này là một đợt phân công tạm thời. Mai có thể đang nghỉ giữa ca.",
              "tenseB": "Đây là lịch lặp lại. Câu không cho biết Mai đang ở đâu lúc nói."
            },
            {
              "aspect": "Cụm động từ",
              "tenseA": "is working",
              "tenseB": "works"
            }
          ],
          "examplePairs": [
            {
              "context": "Lịch thường lệ hay thay đổi tạm thời?",
              "exampleA": {
                "en": "Mai is working at reception this week.",
                "vi": "Tuần này Mai đang trực lễ tân."
              },
              "exampleB": {
                "en": "Mai works at reception every Monday.",
                "vi": "Thứ Hai hằng tuần Mai trực lễ tân."
              },
              "insight": "Cùng một người, cùng một quầy lễ tân. Hãy đổi phạm vi thời gian."
            }
          ],
          "toeicTrap": "Hãy hỏi đây là nếp thường lệ hay một đợt công việc có giới hạn."
        },
        {
          "id": "pres_perf_vs_past_simp",
          "title": "Kết quả bây giờ hay chuyện hôm qua?",
          "pair": [
            "Present Perfect (I have done)",
            "Past Simple (I did)"
          ],
          "murphyUnit": "English Grammar in Use — Unit 13 & 14",
          "explanation": "Cùng một hóa đơn. Đổi câu hỏi từ “Đã trả chưa?” sang “Trả lúc nào?”.",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Đến lúc này",
              "tenseB": "Hôm qua"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Bây giờ hóa đơn không còn nợ. Không nêu một thời điểm quá khứ đã khép lại.",
              "tenseB": "Đặt việc trả tiền trong ngày hôm qua, một khoảng đã kết thúc."
            },
            {
              "aspect": "Cụm động từ",
              "tenseA": "have paid",
              "tenseB": "paid"
            }
          ],
          "examplePairs": [
            {
              "context": "Kết quả bây giờ hay chuyện hôm qua?",
              "exampleA": {
                "en": "We have paid the invoice.",
                "vi": "Chúng tôi đã thanh toán hóa đơn rồi."
              },
              "exampleB": {
                "en": "We paid the invoice yesterday.",
                "vi": "Chúng tôi thanh toán hóa đơn hôm qua."
              },
              "insight": "Cùng một hóa đơn. Đổi câu hỏi từ “Đã trả chưa?” sang “Trả lúc nào?”."
            }
          ],
          "toeicTrap": "Trong cùng một ngày, có thể nhìn lại cả ngày đến hiện tại hoặc kể một việc ở thời điểm đã qua."
        },
        {
          "id": "pres_perf_cont_vs_pres_perf",
          "title": "Đã kiểm bao lâu hay xong bao nhiêu?",
          "pair": [
            "Present Perfect Continuous (I have been doing)",
            "Present Perfect (I have done)"
          ],
          "murphyUnit": "English Grammar in Use — Unit 10",
          "explanation": "Cùng một ca kiểm hàng. Hãy chọn điều người phụ trách cần biết.",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Thời lượng",
              "tenseB": "Số kiện xong"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Tập trung vào công sức đến nay. Có thể vừa tạm dừng, chưa biết số kiện đã xong.",
              "tenseB": "Đếm kết quả đã đạt, chưa chắc cả ca đã kết thúc."
            }
          ],
          "examplePairs": [
            {
              "context": "Đã kiểm bao lâu hay xong bao nhiêu?",
              "exampleA": {
                "en": "We have been checking parcels for two hours.",
                "vi": "Chúng tôi kiểm hàng được hai giờ rồi."
              },
              "exampleB": {
                "en": "We have checked forty parcels.",
                "vi": "Chúng tôi đã kiểm xong 40 kiện hàng."
              },
              "insight": "Cùng một ca kiểm hàng. Hãy chọn điều người phụ trách cần biết."
            }
          ],
          "toeicTrap": "Cả hai câu có số. Hãy xem số đó đo thời gian hay đếm sản phẩm đã hoàn tất."
        },
        {
          "id": "past_cont_vs_past_simp",
          "title": "Khi khách đến, ta đang làm gì?",
          "pair": [
            "Past Continuous (I was doing)",
            "Past Simple (I did)"
          ],
          "murphyUnit": "English Grammar in Use — Unit 6",
          "explanation": "Cùng một lần khách đến. Đổi lúc bắt đầu việc in thẻ.",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Đang in dở",
              "tenseB": "Sau đó mới in"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Việc in bắt đầu trước khi khách đến và còn đang diễn ra lúc đó.",
              "tenseB": "Ở cách kể này, khách đến rồi hành động in mới diễn ra."
            }
          ],
          "examplePairs": [
            {
              "context": "Khi khách đến, ta đang làm gì?",
              "exampleA": {
                "en": "When the guest arrived, I was printing the badge.",
                "vi": "Khi khách đến, tôi đang in thẻ."
              },
              "exampleB": {
                "en": "When the guest arrived, I printed the badge.",
                "vi": "Khách đến rồi tôi mới in thẻ."
              },
              "insight": "Cùng một lần khách đến. Đổi lúc bắt đầu việc in thẻ."
            }
          ],
          "toeicTrap": "Cả hai cách đều có when. Chính quan hệ giữa hai việc quyết định cách kể."
        },
        {
          "id": "past_perf_vs_past_perf_cont",
          "title": "Trước cuộc họp, việc kiểm tra đến đâu?",
          "pair": [
            "Past Perfect (I had done)",
            "Past Perfect Continuous (I had been doing)"
          ],
          "murphyUnit": "English Grammar in Use — Unit 16",
          "explanation": "Quay về lúc bắt đầu họp vào trưa hôm ấy rồi nhìn lại công việc trước đó.",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Kết quả",
              "tenseB": "Quá trình"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Đến lúc họp vào buổi trưa, toàn bộ hồ sơ đã được kiểm xong.",
              "tenseB": "Thời gian làm việc trước buổi họp giải thích vì sao cả nhóm mệt. Chưa rõ đã xong hết chưa."
            }
          ],
          "examplePairs": [
            {
              "context": "Trước cuộc họp, việc kiểm tra đến đâu?",
              "exampleA": {
                "en": "By noon, we had checked all the files.",
                "vi": "Đến trưa hôm ấy, chúng tôi đã kiểm xong mọi hồ sơ."
              },
              "exampleB": {
                "en": "By noon, we had been checking files for hours.",
                "vi": "Đến trưa hôm ấy, chúng tôi đã kiểm hồ sơ được nhiều giờ."
              },
              "insight": "Quay về lúc bắt đầu họp vào trưa hôm ấy rồi nhìn lại công việc trước đó."
            }
          ],
          "toeicTrap": "Với trạng thái như quen biết, có thể dùng had known dù câu nói về thời lượng."
        },
        {
          "id": "will_vs_be_going_to",
          "title": "Vừa quyết định hay đã có dự định?",
          "pair": [
            "Will (I will do)",
            "Be going to (I am going to do)"
          ],
          "murphyUnit": "English Grammar in Use — Unit 20, 21, 23",
          "explanation": "Cùng là gọi cho khách. Điều thay đổi là lúc người nói quyết định.",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Vừa nhận lời",
              "tenseB": "Đã định trước"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Đồng nghiệp vừa xin giúp đỡ. Tôi nhận lời ngay lúc này.",
              "tenseB": "Việc gọi khách đã có trong kế hoạch trước lúc nói."
            }
          ],
          "examplePairs": [
            {
              "context": "Vừa quyết định hay đã có dự định?",
              "exampleA": {
                "en": "I will call the client after lunch.",
                "vi": "Để tôi gọi cho khách sau bữa trưa."
              },
              "exampleB": {
                "en": "I am going to call the client after lunch.",
                "vi": "Tôi định gọi cho khách sau bữa trưa."
              },
              "insight": "Cùng là gọi cho khách. Điều thay đổi là lúc người nói quyết định."
            }
          ],
          "toeicTrap": "Khi dự đoán, cả hai cách có thể phù hợp. Be going to thường nhấn mạnh căn cứ hiện có."
        },
        {
          "id": "future_cont_vs_future_perf",
          "pair": [
            "Future Continuous",
            "Future Perfect"
          ],
          "murphyUnit": "Unit 24",
          "table": [
            {
              "aspect": "Góc nhìn",
              "tenseA": "Đang kiểm",
              "tenseB": "Đã kiểm xong"
            },
            {
              "aspect": "Điều muốn nói",
              "tenseA": "Mốc 3 giờ nằm trong quá trình kiểm tra. Chưa nói lúc nào xong.",
              "tenseB": "Từ mốc 3 giờ nhìn lại, dự kiến đơn hàng đã được kiểm tra xong."
            }
          ],
          "title": "Lúc 3 giờ mai, đang làm hay đã xong?",
          "explanation": "Giữ nguyên thời điểm báo cáo tiến độ và thay đổi trạng thái dự kiến của công việc.",
          "examplePairs": [
            {
              "context": "Lúc 3 giờ mai, đang làm hay đã xong?",
              "exampleA": {
                "en": "At three tomorrow, we will be checking the order.",
                "vi": "Lúc 3 giờ mai, dự kiến chúng tôi đang kiểm đơn hàng."
              },
              "exampleB": {
                "en": "By three tomorrow, we will have checked the order.",
                "vi": "Chậm nhất 3 giờ mai, chúng tôi dự kiến đã kiểm xong đơn hàng."
              },
              "insight": "Giữ nguyên thời điểm báo cáo tiến độ và thay đổi trạng thái dự kiến của công việc."
            }
          ],
          "toeicTrap": "By nêu hạn cuối. Nếu chỉ hứa làm trước hạn thì will check cũng có thể phù hợp."
        }
      ],
      "sequenceRules": [
        {
          "pattern": "Khi nào việc tiếp theo sẽ xảy ra?",
          "ruleVi": "Vế chỉ thời gian đặt mốc bằng hiện tại đơn, kể cả khi cả hai việc còn ở tương lai. Vế chính nói điều sẽ xảy ra sau mốc đó.",
          "exampleEn": "As soon as you confirm the booking, we will issue the tickets.",
          "exampleVi": "Ngay khi bạn xác nhận đặt chỗ, chúng tôi sẽ xuất vé.",
          "trapNote": "Phân biệt câu hỏi gián tiếp I wonder when it will start. Ở đó, when hỏi thời điểm, không nối hai sự việc."
        },
        {
          "pattern": "Nhìn lại từ một sự kiện tương lai",
          "ruleVi": "Hãy hình dung đã đến lúc sự kiện bắt đầu. Khi ấy, việc chuẩn bị dự kiến đã xong. Vế chỉ mốc dùng hiện tại đơn.",
          "exampleEn": "By the time the conference starts, we will have arranged the chairs.",
          "exampleVi": "Đến khi hội nghị bắt đầu, chúng tôi dự kiến đã xếp ghế xong.",
          "trapNote": "Nếu lúc đó công việc còn đang diễn ra, có thể dùng will be arranging."
        },
        {
          "pattern": "Nhìn lại từ một sự kiện đã qua",
          "ruleVi": "Câu nêu mốc quá khứ trước rồi nhìn lại việc đã hoàn tất. Thứ tự kể đảo ngược thứ tự thực tế.",
          "exampleEn": "By the time the doctor arrived, the nurse had already checked my temperature.",
          "exampleVi": "Khi bác sĩ đến, y tá đã đo thân nhiệt cho tôi xong.",
          "trapNote": "Với by the time, hãy xác định điều gì đã xong và điều gì còn đang diễn ra."
        },
        {
          "pattern": "Một mốc bắt đầu, một khoảng kéo dài",
          "ruleVi": "Việc phục vụ khách hoặc mối quen biết vẫn tiếp tục đến nay. Since dẫn vào sự kiện đánh dấu điểm bắt đầu.",
          "exampleEn": "We have served local families since the store opened.",
          "exampleVi": "Chúng tôi phục vụ các gia đình trong vùng từ khi cửa hàng khai trương đến nay.",
          "trapNote": "Khi kể từ một mốc quá khứ, vế chính có thể dùng had + V3. Hãy xác định điểm cuối trước."
        },
        {
          "pattern": "Việc đang làm và sự kiện xen vào",
          "ruleVi": "Việc đang làm là nền. Tiếng chuông hoặc sự xuất hiện của khách là sự kiện xen vào. Ta chưa biết công việc có dừng lại hay không.",
          "exampleEn": "While Mai was reading the file, her phone rang.",
          "exampleVi": "Khi Mai đang đọc hồ sơ thì điện thoại reo.",
          "trapNote": "Có thể nói Mai was reading the file when her phone rang. Hãy nhận ra việc làm nền dù đổi vị trí từ nối."
        },
        {
          "pattern": "Used to · Từng làm, đã quen hay đang làm quen?",
          "ruleVi": "Used to + V nói về thói quen hoặc trạng thái trước kia, nay đã đổi. Be used to là đã quen. Get used to là dần quen. Hai mẫu sau nhận danh từ hoặc V-ing vì to là giới từ.",
          "exampleEn": "I used to work nights, but now I work mornings.",
          "exampleVi": "Trước kia tôi làm ca đêm, giờ tôi làm ca sáng.",
          "trapNote": "Có thể chia be và get theo thời gian. Khi hỏi về thói quen cũ, dùng Did + S + use to + V?"
        },
        {
          "pattern": "Hai việc nối tiếp",
          "ruleVi": "Kể việc làm trước rồi kể việc làm sau. Hai động từ quá khứ đơn đã cho biết trình tự, không cần thêm had.",
          "exampleEn": "We checked the order and then shipped it.",
          "exampleVi": "Chúng tôi kiểm tra đơn hàng rồi gửi đi.",
          "trapNote": ""
        },
        {
          "pattern": "Hai việc diễn ra song song",
          "ruleVi": "Đặt mình vào giữa hai việc đang diễn ra cùng lúc. Hai việc có thể bắt đầu và kết thúc vào những thời điểm khác nhau.",
          "exampleEn": "While I was greeting visitors, Linh was printing badges.",
          "exampleVi": "Trong lúc tôi đón khách, Linh đang in thẻ.",
          "trapNote": "While cũng nối được hai trạng thái hoặc thói quen. Chọn dạng động từ theo ý từng vế."
        },
        {
          "pattern": "Chờ xong việc thứ nhất rồi mới làm tiếp",
          "ruleVi": "Chỉ gửi sau khi kiểm tra xong. Trong vế thời gian, hiện tại hoàn thành nhấn mạnh đã xong. Hiện tại đơn cũng có thể dùng khi thứ tự đã rõ.",
          "exampleEn": "Once we have checked the figures, we will send the report.",
          "exampleVi": "Sau khi kiểm tra xong số liệu, chúng tôi sẽ gửi báo cáo.",
          "trapNote": "Khi hai hành động xảy ra cùng lúc, đừng dùng dạng hoàn thành để ép một việc xong trước."
        },
        {
          "pattern": "Khi chủ ngữ nhận tác động",
          "ruleVi": "Hệ thống được cài, máy quét được thay. Khi chủ ngữ nhận tác động, dùng was hoặc were + V3 để kể việc đã qua. Việc đó là mốc bắt đầu.",
          "exampleEn": "We have saved time since the system was installed.",
          "exampleVi": "Chúng tôi tiết kiệm được thời gian kể từ khi hệ thống được cài đặt.",
          "trapNote": "Chọn was cho một hệ thống, were cho nhiều máy quét. Vế chính tính từ lần thay đổi ấy đến nay."
        }
      ]
    },
    "cheatSheet": [
      {
        "signal": "since / for",
        "rule": "Mốc bắt đầu hay độ dài? Nếu trạng thái còn đúng đến nay, có thể dùng hiện tại hoàn thành đơn. Một giai đoạn đã khép lại có thể đi với quá khứ đơn.",
        "example": "We have owned this building for ten years."
      },
      {
        "signal": "yesterday / ago / last week",
        "rule": "Việc thuộc quá khứ. Kể trọn việc thì dùng quá khứ đơn. Đang làm dở tại mốc đó thì cân nhắc quá khứ tiếp diễn.",
        "example": "At noon yesterday, we were unloading a truck."
      },
      {
        "signal": "next week / soon",
        "rule": "Lịch công bố có thể dùng hiện tại đơn. Cuộc hẹn đã thu xếp thường dùng hiện tại tiếp diễn. Dự đoán có thể dùng will hoặc be going to.",
        "example": "We are meeting the auditor next week."
      },
      {
        "signal": "currently / right now",
        "rule": "Hỏi xem đây là trạng thái hay hành động đang làm. Trạng thái như cần hoặc biết thường dùng dạng đơn.",
        "example": "We need a replacement right now."
      },
      {
        "signal": "by Friday",
        "rule": "Đó là hạn cuối. Lời hứa có thể dùng will + V. Nếu nhìn từ thứ Sáu về kết quả dự kiến, dùng will have + V3.",
        "example": "I will reply by Friday."
      },
      {
        "signal": "by the time",
        "rule": "Tìm mốc trong vế phụ. Nếu nhìn lại một việc đã xong trước mốc quá khứ, dùng had + V3.",
        "example": "By the time I called, the shop had closed."
      },
      {
        "signal": "be / get used to",
        "rule": "Đã quen hay dần quen? Sau to ở đây là danh từ hoặc V-ing. Thói quen cũ dùng used to + V.",
        "example": "Our interns are getting used to the new schedule."
      }
    ],
    "traps": [
      {
        "title": "Cả hai việc đều ở tương lai",
        "trapDescription": "Ta dễ thêm will vào cả hai vế vì cả hai việc đều chưa xảy ra.",
        "correctRule": "Xác định vế đặt mốc. Nếu muốn nhấn mạnh xong hẳn, vế này còn có thể dùng hiện tại hoàn thành.",
        "badExample": "Once the courier will arrive, I will sign.",
        "goodExample": "Once the courier arrives, I will sign.",
        "structure": "Once + hiện tại đơn, mệnh đề chính dùng will + V.",
        "contrast": "Tài xế đến là mốc cho việc ký. Vế này dùng arrives."
      },
      {
        "title": "Mốc bắt đầu nằm ở vế nào?",
        "trapDescription": "Thấy since dễ khiến ta chia cả hai vế giống nhau.",
        "correctRule": "Đọc riêng từng vế, tìm điểm đầu và điểm cuối rồi mới chọn dạng động từ.",
        "badExample": "I know the manager since she joined us.",
        "goodExample": "I have known the manager since she joined us.",
        "structure": "Khoảng đến nay + since + sự kiện đã qua.",
        "contrast": "Việc gia nhập xảy ra một lần. Trạng thái quen biết kéo dài đến giờ."
      },
      {
        "title": "Khoảng đo còn mở hay đã khép?",
        "trapDescription": "Từ last có thể khiến ta bỏ qua điểm cuối của khoảng đo.",
        "correctRule": "Vẽ điểm cuối trước. Phân biệt last year với in the last year.",
        "badExample": "We have opened two stores last year.",
        "goodExample": "We opened two stores last year.",
        "structure": "Quá khứ đã khép lại khác với tổng số tính đến nay.",
        "contrast": "Năm ngoái đã kết thúc. Nếu đếm trong 12 tháng tính đến bây giờ, có thể nói We have opened two stores in the last year."
      },
      {
        "title": "Used to · Thói quen cũ hay sự quen thuộc?",
        "trapDescription": "Ta dễ coi to là dấu hiệu của nguyên mẫu trong cả hai mẫu.",
        "correctRule": "Thử thay phần sau to bằng một danh từ. Nếu vẫn đúng nghĩa quen với điều gì, chọn danh từ hoặc V-ing.",
        "badExample": "Mai is used to work late.",
        "goodExample": "Mai is used to working late.",
        "structure": "Be used to + danh từ hoặc V-ing.",
        "contrast": "Có is nên câu nói Mai đã quen. Mai used to work late kể một thói quen cũ."
      },
      {
        "title": "Hạn chót và góc nhìn",
        "trapDescription": "Thấy by, ta dễ ghép have với nguyên mẫu hoặc ép mọi lời hứa sang dạng hoàn thành.",
        "correctRule": "Tìm ý định của người nói trước khi chọn cấu trúc.",
        "badExample": "By noon, we will have send the files.",
        "goodExample": "By noon, we will have sent the files.",
        "structure": "Will + V để hứa. Will have + V3 để nhìn lại kết quả.",
        "contrast": "Sau will have cần V3. Nếu chỉ hứa gửi đúng hạn, We will send the files by noon cũng tự nhiên."
      },
      {
        "title": "Đo thời lượng của một trạng thái",
        "trapDescription": "Thấy for, ta dễ chọn tiếp diễn mà chưa xét nghĩa của động từ.",
        "correctRule": "Xét động từ diễn tả trạng thái hay hoạt động rồi mới xét độ dài.",
        "badExample": "We have been owning this office for a year.",
        "goodExample": "We have owned this office for a year.",
        "structure": "Trạng thái sở hữu đến nay dùng have hoặc has + V3.",
        "contrast": "Sở hữu là trạng thái. Sửa văn phòng là hoạt động, có thể dùng have been renovating."
      }
    ],
    "workedExample": {
      "questionStem": "The airline plans to notify passengers soon. It _______ the new flight schedule by Friday.",
      "options": [
        "A. announce",
        "B. will announce",
        "C. announced",
        "D. has been announced"
      ],
      "correctIndex": 1,
      "correctOption": "B. will announce",
      "explanationStepByStep": [
        "Hãng là bên thông báo. Việc dự kiến diễn ra trong tương lai.",
        "Chủ ngữ It số ít. Dạng nguyên mẫu đứng riêng không phù hợp, dạng quá khứ không hợp kế hoạch sắp tới.",
        "Will announce nêu điều dự kiến làm trước hạn. By Friday không bắt buộc dùng tương lai hoàn thành."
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
        "title": "1. Tìm chủ ngữ chính trong câu dài",
        "description": "Khi chủ ngữ có nhiều từ bổ nghĩa, danh từ gần động từ chưa chắc là chủ ngữ chính. Ví dụ, trong the shipment of electronic components, shipment là danh từ trung tâm. Học cách tìm trung tâm của chủ ngữ rồi mới chọn động từ số ít hay số nhiều.",
        "rules": [
          {
            "title": "Cụm giới từ chèn giữa (Prepositional Phrases)",
            "formula": "S (chính) + [giới từ + N phụ] + VERB",
            "explanation": "Trong mẫu này, động từ hòa hợp với danh từ trung tâm của chủ ngữ, không phải danh từ nằm trong cụm giới từ bổ nghĩa. Ví dụ, the shipment of components có chủ ngữ trung tâm là shipment.",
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
        "description": "Each of the participants và a number of participants đều nói về người tham gia, nhưng cách chia động từ khác nhau. Hãy nhận diện từ hoặc cụm từ quyết định số của chủ ngữ.",
        "rules": [
          {
            "title": "Each, everyone, somebody và các mẫu chủ ngữ số ít",
            "formula": "Each / Every / Anyone / Everyone / Somebody / Nobody / Either of / Neither of + V(số ít)",
            "explanation": "Các mẫu each of, everyone và somebody trong bài này thường lấy động từ số ít. Không áp dụng quy tắc này cho mọi đại từ bất định, chẳng hạn several hoặc many.",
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
        "description": "So sánh hai nhóm: neither A nor B thường hòa hợp với thành phần gần động từ, còn A along with B vẫn lấy A làm chủ ngữ chính. Nhận diện cụm nối trước khi chia động từ.",
        "rules": [
          {
            "title": "Either... or, Neither... nor, Not only... but also (Chia theo B gần nhất)",
            "formula": "Either A or B + VERB (chia theo B)  |  Neither A nor B + VERB (chia theo B)  |  Not only A but also B + VERB (chia theo B)",
            "explanation": "Trong ba mẫu liên từ tương quan đang xét, thường hòa hợp với chủ ngữ gần động từ hơn. Khi hai chủ ngữ khác số gây câu gượng, nên viết lại câu.",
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
        "description": "Khi nói về một tập thể như committee, cần xét tập thể được xem là một đơn vị hay các thành viên. Với there is/are, hãy nhìn cụm danh từ theo sau để chọn dạng động từ.",
        "rules": [
          {
            "title": "Danh từ Tập hợp doanh nghiệp (staff, committee, board, management)",
            "formula": "The committee / board / management / staff + V(số ít khi coi là một thể thống nhất)",
            "explanation": "Danh từ tập hợp thường đi với động từ số ít khi coi nhóm là một đơn vị. Tiếng Anh Anh cũng cho phép số nhiều khi nhấn mạnh các thành viên; staff có thể dùng số nhiều. Không coi đây là quy định riêng của ETS.",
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
        "Mẫu bị động cơ bản: S + be + V3 (+ by + tác nhân). Với động từ hai tân ngữ, có thể giữ một tân ngữ.",
        "Thể truyền khiến: Have/Get something + V3/V-ed (nhờ/thuê ai làm việc gì)"
      ],
      "deepInsight": "Trước hết xác định động từ có thể dùng với tân ngữ và chủ ngữ là tác nhân hay đối tượng. Không có tân ngữ không đủ để kết luận bị động: The parcel arrived là chủ động. Một số câu bị động vẫn có tân ngữ: She was offered a job."
    },
    "detailedSections": [
      {
        "title": "1. Cấu trúc bị động theo các nhóm thì",
        "description": "Khi muốn nhấn mạnh đối tượng chịu tác động thay vì người thực hiện, ta thường dùng bị động với be + V3. V3 giữ nguyên, còn dạng be thay đổi theo thì và chủ ngữ. Học phần này so sánh các thì đơn, hoàn thành, tiếp diễn và mẫu có modal.",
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
            "explanation": "Trong các mẫu với be đang học, bị động hoàn thành dùng been và bị động tiếp diễn dùng being. Dạng will have been + V3 cũng tồn tại; dạng hoàn thành tiếp diễn bị động hiếm gặp và thường được diễn đạt lại.",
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
            "explanation": "Trong mẫu bị động đơn với modal, dùng modal + be + V3. Be giữ nguyên mẫu sau modal; V3 biểu thị hành động mà chủ ngữ chịu tác động.",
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
        "description": "Có những câu bị động vẫn còn tân ngữ sau động từ, chẳng hạn khi ai đó được cấp quyền truy cập. Ta cũng học mẫu have/get + vật + V3 để diễn đạt việc nhờ người khác làm một dịch vụ.",
        "rules": [
          {
            "title": "Bị động với Động từ 2 tân ngữ (give, send, offer, grant)",
            "formula": "S(người) + be + V3 + Object(vật)  |  S(vật) + be + V3 + to/for + Object(người)",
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
            "explanation": "Thường diễn tả việc sắp xếp cho người khác làm một việc; have something done còn có thể diễn tả trải nghiệm ngoài ý muốn, như have a bag stolen.",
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
        "title": "3. Bị động trong câu tường thuật và thông báo",
        "description": "Khi muốn nói một điều được báo cáo, kỳ vọng hoặc lên lịch mà không cần nêu người báo cáo, ta có thể dùng It is reported that... hoặc S + be expected to... Học cách phân biệt hai mẫu theo thành phần đứng sau.",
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
            "explanation": "Chủ ngữ là đối tượng được nói đến. Sau to có thể dùng động từ chủ động (to finish) hoặc bị động (to be finished), tùy vai trò và nghĩa.",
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
        "correctRule": "Động từ dùng nội động trong nghĩa đang xét không có tân ngữ trực tiếp để chuyển thành chủ ngữ bị động thông thường. Một số động từ có cả cách dùng nội động và ngoại động; một số cụm động từ + giới từ có thể tạo bị động.",
        "badExample": "The incident was happened during the night shift. (SAI)",
        "goodExample": "The incident happened during the night shift. (ĐÚNG)"
      },
      {
        "title": "Bẫy Thể truyền khiến: Have someone DO vs Have something DONE",
        "trapDescription": "Khi dùng 'have / get' để nhờ vả hoặc thuê dịch vụ: Nếu tân ngữ là NGƯỜI làm thì dùng V nguyên mẫu (have someone do); nếu tân ngữ là VẬT chịu tác động thì dùng V3/V-ed (have something done).",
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
        "Liên từ phụ thuộc trong các cặp đang học + mệnh đề (S + V, có thể không có O)",
        "GIỚI TỪ (Preposition) + Cụm Danh từ (Noun Phrase) / V-ing",
        "Nhóm 'Mặc dù': Although / Even though / While (+ S + V) VS Despite / In spite of (+ Noun/V-ing)",
        "Nhóm 'Bởi vì': Because / Since / As (+ S + V) VS Because of / Due to / Owing to (+ Noun/V-ing)"
      ],
      "deepInsight": "Kiểm tra cấu trúc theo sau, nghĩa và quan hệ với mệnh đề chính. Because it rained / because of the rain là một cặp đối chiếu; không áp dụng quy tắc có S+V cho mọi từ nối."
    },
    "detailedSections": [
      {
        "title": "1. Phân biệt liên từ và giới từ cùng nghĩa",
        "description": "Hai từ có thể cùng nghĩa tiếng Việt nhưng không dùng chung một cấu trúc. Ví dụ, although và despite đều có nghĩa là mặc dù.\n\nSau although thường là một mệnh đề (có chủ ngữ và động từ), còn sau despite là danh từ, cụm danh từ hoặc V-ing.\n\nTrong học phần này, ta sẽ luyện cách phân biệt ba nhóm: tương phản, nguyên nhân và thời gian. Khi làm TOEIC, hãy nhìn cả nghĩa của câu lẫn cấu trúc ngay sau chỗ trống.",
        "rules": [
          {
            "title": "Nhóm Tương phản ('Mặc dù')",
            "formula": "LIÊN TỪ: Although / Even though / Though + S + V  |  GIỚI TỪ: Despite / In spite of + Noun / V-ing",
            "explanation": "Cả hai nhóm đều diễn tả sự tương phản: một việc vẫn xảy ra mặc dù có trở ngại. Khác biệt nằm ở phần theo sau: liên từ đi với mệnh đề, còn giới từ đi với danh từ, cụm danh từ hoặc V-ing.",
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
            "tip": "Không đặt trực tiếp một mệnh đề có chủ ngữ và động từ chia thì sau despite hoặc in spite of. Có thể dùng despite the fact that + S + V nếu cần một mệnh đề đầy đủ."
          },
          {
            "title": "Nhóm Nguyên nhân ('Bởi vì')",
            "formula": "LIÊN TỪ: Because / Since / As / Now that + S + V  |  GIỚI TỪ: Because of / Due to / Owing to + Noun / V-ing",
            "explanation": "Cả hai nhóm đều giải thích vì sao một việc xảy ra. Dùng because, since, as hoặc now that trước mệnh đề chỉ nguyên nhân; dùng because of, due to hoặc owing to trước danh từ, cụm danh từ hoặc V-ing.",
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
            "tip": "During đi với cụm danh từ chỉ sự kiện hoặc thời kỳ; while thường đi với mệnh đề và cũng có thể đi với mệnh đề rút gọn dạng V-ing."
          }
        ]
      },
      {
        "title": "2. Phân biệt Giới từ Thời gian kinh điển: By vs Until, During vs For",
        "description": "Học phần này giúp phân biệt hạn chót hoàn thành (by) với việc kéo dài đến một mốc (until), và thời gian diễn ra sự kiện (during) với độ dài của một khoảng thời gian (for).",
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
        "description": "Học cách diễn đạt điều kiện và sự chuẩn bị: unless nói về trường hợp ngoại lệ, provided that và as long as nêu điều kiện, còn in case nói về việc chuẩn bị trước để phòng một tình huống có thể xảy ra.",
        "rules": [
          {
            "title": "Unless (= If not: Trừ phi, nếu không)",
            "formula": "Unless + mệnh đề điều kiện, mệnh đề chính (ví dụ will / can...)",
            "explanation": "Unless thường có nghĩa là nếu không hoặc trừ khi. Không tự động thêm not chỉ vì bản dịch tiếng Việt có chữ không; hãy xét nghĩa của điều kiện trong cả câu.",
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
        "title": "1. Các động từ thường đi với to + V",
        "description": "Sau plan, decide hoặc agree, ta thường dùng to + động từ nguyên mẫu để nói về hành động dự định, quyết định hoặc đồng ý thực hiện. Ví dụ: decide to leave. Hãy học mẫu đi kèm từng động từ, không chỉ đoán theo nghĩa tương lai.",
        "rules": [
          {
            "title": "Nhóm động từ dự định, quyết định, cam kết",
            "formula": "decide / plan / intend / agree / refuse / promise / offer / afford / manage + TO-V",
            "explanation": "Khi dùng các động từ trong danh sách để diễn đạt hành động dự định hoặc quyết định như các ví dụ, mẫu cần học là động từ + to + V.",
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
        "title": "2. Các động từ thường đi với V-ing",
        "description": "Một số động từ nhận V-ing làm bổ ngữ, chẳng hạn consider traveling và enjoy reading. Học cách nhận diện mẫu của động từ chính để phân biệt với plan to travel.",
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
        "title": "3. Khi to là giới từ, không phải dấu hiệu nguyên mẫu",
        "description": "To không phải lúc nào cũng đứng trước động từ nguyên mẫu. Trong look forward to, to là giới từ, nên có thể theo sau bằng danh từ hoặc V-ing. Ví dụ: look forward to meeting you.",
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
        "title": "4. Động từ đổi nghĩa khi đi với to + V hoặc V-ing",
        "description": "Một số động từ chấp nhận cả hai dạng nhưng diễn đạt ý khác nhau. Ví dụ, stop working là ngừng làm việc, còn stop to work là dừng một việc khác để làm việc. Học cách phân biệt remember, regret, stop và try theo nghĩa của cả câu.",
        "rules": [
          {
            "title": "Remember & Forget: To-V (bổn phận tương lai) vs V-ing (hồi tưởng quá khứ)",
            "formula": "remember to do (nhớ phải làm gì)  |  remember doing (nhớ là đã từng làm gì)",
            "explanation": "Với remember/forget, to-V nói về việc cần nhớ để thực hiện, còn V-ing nói về ký ức của trải nghiệm đã có. Mốc thời gian tương đối so với hành động nhớ, không phải luôn tương lai hoặc quá khứ so với hiện tại.",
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
            "explanation": "Regret to inform dùng khi tiếc phải thông báo một điều; regret doing dùng khi hối tiếc về việc mình đã làm. Hãy xác định người nói đang thông báo hay nhìn lại một hành động.",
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
            "explanation": "'stop to do' mang tính mục đích (in order to do); 'stop doing' nghĩa là ngừng hoạt động đó, có thể tạm thời hoặc lâu dài.",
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
        "description": "Các cụm như have difficulty doing và spend time doing diễn đạt khó khăn hoặc thời gian dành cho một hoạt động. Hãy học nguyên mẫu cấu trúc và cách dùng V-ing sau mỗi cụm.",
        "rules": [
          {
            "title": "Cụm 'There is no point in' / 'It's no use' / 'It's worth'",
            "formula": "there is no point in / it's no use / it's not worth + V-ING",
            "explanation": "Khi dùng một hành động làm bổ ngữ trong các mẫu này, chọn V-ing. Một số mẫu cũng nhận cụm danh từ, như worth the effort hoặc no point in another meeting.",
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
        "trapDescription": "Thí sinh thấy chữ 'to' là tự động chọn động từ nguyên thể (V-inf). Trong các cụm: 'look forward to', 'committed to', 'prior to', chữ 'to' là giới từ, nên có thể theo sau bằng cụm danh từ hoặc V-ing, không dùng nguyên mẫu trực tiếp.",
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
        "Quá khứ phân từ: V3/V-ed thường biểu thị bị động hoặc kết quả/trạng thái; không xác định chỉ bằng sự có mặt của tân ngữ.",
        "Rút gọn mệnh đề quan hệ: The man [who is speaking] -> The man speaking; The document [which was signed] -> The document signed",
        "Rút gọn mệnh đề trạng ngữ đầu câu: [V-ing/V-ed]..., S + V + O"
      ],
      "deepInsight": "Xét danh từ được bổ nghĩa và quan hệ tác động hoặc trạng thái, không chỉ nhìn có tân ngữ sau chỗ trống. Ví dụ a broken window, a growing company, an interested employee, an interesting speaker."
    },
    "detailedSections": [
      {
        "title": "1. Tính từ phân từ (Participle Adjectives): V-ing vs V-ed",
        "description": "Một phân từ có thể bổ nghĩa cho danh từ. Với cặp tính từ cảm xúc như interesting và interested, dạng -ing thường mô tả điều gây hứng thú, còn -ed mô tả người cảm thấy hứng thú. Với các phân từ khác, hãy xét nghĩa chủ động, bị động hoặc trạng thái kết quả.",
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
        "description": "So sánh mệnh đề quan hệ đầy đủ với cụm phân từ ngắn hơn: người thực hiện hành động thường được mô tả bằng V-ing, đối tượng chịu tác động thường bằng V3. Ta cũng học Having + V3 để diễn đạt một việc xảy ra trước việc khác.",
        "rules": [
          {
            "title": "Rút gọn Mệnh đề quan hệ thành Cụm phân từ",
            "formula": "N + [who/which is + V-ing] -> N + V-ING  |  N + [which is + V-ed] -> N + V-ED",
            "explanation": "Có thể dùng cụm V-ing để bổ nghĩa mang nghĩa chủ động, và V3 cho nhiều nghĩa bị động. Không phải mệnh đề quan hệ nào cũng rút gọn được mà vẫn giữ nguyên thời gian và nghĩa.",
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
            "formula": "Having + V3/V-ed + (Object), S + V (theo ngữ cảnh)",
            "explanation": "Having + V3 thường diễn đạt hành động xảy ra trước hành động của mệnh đề chính; mệnh đề chính không bắt buộc ở quá khứ. Hai mệnh đề thường có cùng chủ ngữ.",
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
        "trapDescription": "Trong mẫu mệnh đề phân từ không có chủ ngữ riêng đang học, chủ ngữ mệnh đề chính phải là đối tượng được mô tả: thực hiện hành động với V-ing hoặc chịu tác động với V3.",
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
        "title": "1. Chọn đại từ quan hệ theo chức năng",
        "description": "Mệnh đề quan hệ bổ sung thông tin về một danh từ. Ví dụ, who có thể làm chủ ngữ, whom làm tân ngữ trong văn phong trang trọng, còn whose chỉ sở hữu. Hãy xem phần sau đại từ còn thiếu thành phần nào.",
        "rules": [
          {
            "title": "Đại từ chỉ người: WHO vs WHOM",
            "formula": "N(người) + WHO + VERB  |  N(người) + WHOM/WHO + S + V",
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
        "title": "2. Khi không dùng đại từ quan hệ that",
        "description": "Trong mệnh đề quan hệ, không dùng that ngay sau giới từ hoặc để mở đầu mệnh đề không xác định. Hãy chọn which hoặc whom sau giới từ, và chọn đại từ phù hợp khi có dấu phẩy.",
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
        "description": "Một mệnh đề quan hệ có thể chỉ bổ sung thông tin không cần thiết để nhận diện danh từ, thường được ngăn bằng dấu phẩy. Ta cũng học cách đặt giới từ trước whom hoặc which trong văn phong trang trọng.",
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
            "formula": "Giới từ (in, to, with, for, about) + WHOM (cho người)  |  Giới từ (in, to, with, for, about) + WHICH (cho vật)",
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
        "correctRule": "Sau giới từ: in which / to whom. Không dùng in that với that là đại từ quan hệ. In that vẫn có cách dùng liên từ mang nghĩa 'ở chỗ rằng'.",
        "badExample": "The project in that we invested was successful. (SAI)",
        "goodExample": "The project in which we invested was successful. (ĐÚNG)"
      },
      {
        "title": "Bẫy Lược bỏ Đại từ Quan hệ: Chỉ được lược bỏ khi làm Tân ngữ",
        "trapDescription": "Thí sinh hay nhầm lẫn quy tắc lược bỏ đại từ. Trong mệnh đề quan hệ xác định, có thể lược bỏ đại từ quan hệ làm tân ngữ (khi giới từ không đứng trước đại từ). Không lược bỏ trong mệnh đề không xác định. Nếu sau đại từ là Động từ (đại từ làm chủ ngữ), KHÔNG ĐƯỢC tự ý bỏ đại từ trừ khi rút gọn thành V-ing/V-ed.",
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
        "Đảo ngữ Loại 1: SHOULD + S + V-inf, S + will/can + V-inf (tương ứng với If + S + should + V, mang sắc thái trang trọng/khả năng)",
        "Đảo ngữ Loại 2: WERE + S + to-V / Were + S..., S + would + V-inf",
        "Đảo ngữ Loại 3: HAD + S + V3/V-ed, S + would have + V3"
      ],
      "deepInsight": "Xác định thời gian và mức độ giả định của cả hai vế. Chỉ dùng đảo ngữ should khi phù hợp với nghĩa điều kiện; dấu phẩy hoặc will ở vế sau không đủ để xác định đáp án."
    },
    "detailedSections": [
      {
        "title": "1. Đảo ngữ trong câu điều kiện",
        "description": "Trong thư từ trang trọng, một số câu điều kiện có thể bỏ if và đảo should hoặc had lên trước chủ ngữ. Ví dụ, Should you need help tương ứng với If you should need help. Hãy nhận diện điều kiện và kết quả trước khi đổi trật tự từ.",
        "rules": [
          {
            "title": "Đảo ngữ Câu điều kiện Loại 1 với SHOULD",
            "formula": "SHOULD + S + V-inf, S + will/can + V-inf (hoặc Câu mệnh lệnh: Please + V-inf)",
            "explanation": "Should + S + V có thể thay cho một mẫu điều kiện với if trong văn phong trang trọng. Phần sau dấu phẩy nêu điều cần làm hoặc kết quả nếu điều kiện xảy ra.",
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
        "description": "Khi dùng động từ như recommend hoặc require để nêu đề nghị, ta có thể dùng that + chủ ngữ + động từ nguyên mẫu không to. Học cách nhận ra mẫu giả định này thay vì tự động thêm -s theo chủ ngữ.",
        "rules": [
          {
            "title": "Cấu trúc với Động từ Khuyến nghị / Yêu cầu",
            "formula": "S1 + (suggest / recommend / request / require / insist / mandate) + that + S2 + (should) + V-INF",
            "explanation": "Trong mẫu giả định chỉ yêu cầu hoặc khuyến nghị, động từ sau that ở dạng nguyên mẫu không to, kể cả khi chủ ngữ số ít. Một biến thể là should + nguyên mẫu.",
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
        "description": "Mỗi câu điều kiện có một phần nêu điều kiện và một phần nêu kết quả. Phân biệt khả năng thực tế ở hiện tại hoặc tương lai, giả định trái thực tế hiện tại và giả định trái thực tế quá khứ; sau đó đối chiếu với wish.",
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
            "formula": "If + S + V2/were (were dùng được cho mọi ngôi trong giả định; was cũng gặp trong cách dùng ít trang trọng), S + would / could + V-inf",
            "explanation": "Loại 2 diễn đạt một tình huống giả định trái thực tế hoặc ít có khả năng xảy ra ở hiện tại hoặc tương lai.",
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
        "title": "Unless và phủ định: xét nghĩa của cả điều kiện",
        "trapDescription": "Unless thường có nghĩa if not, nên không thêm phủ định nếu làm đổi nghĩa dự định. Mệnh đề phủ định sau unless vẫn có thể đúng khi ngữ cảnh yêu cầu.",
        "correctRule": "Unless + mệnh đề điều kiện, mệnh đề chính (ví dụ will / can...)",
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
        "title": "1. Từ chỉ mức độ trong so sánh hơn",
        "description": "Faster cho biết nhanh hơn; much faster cho biết nhanh hơn nhiều. Học các từ có thể bổ nghĩa cho dạng so sánh hơn, như much, far và significantly.",
        "rules": [
          {
            "title": "Trạng từ chỉ mức độ đi với So sánh hơn",
            "formula": "much / far / significantly / considerably / substantially + MORE / Adj-er",
            "explanation": "Much, far và significantly nhấn mạnh mức chênh lệch trong so sánh hơn. Trong mẫu thông thường, dùng much faster thay vì very faster.",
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
        "description": "So sánh bằng cho biết hai đối tượng ngang nhau về một đặc điểm, thường dùng as ... as. So sánh kép diễn đạt hai sự thay đổi có liên hệ, như càng luyện nhiều thì càng tiến bộ.",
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
        "description": "Ta sẽ chọn giữa dạng -er/-est và more/most, nhận diện các dạng bất quy tắc, rồi học mẫu twice as ... as để so sánh gấp hai lần.",
        "rules": [
          {
            "title": "Tính từ ngắn vs Tính từ dài & Bất quy tắc",
            "formula": "1 âm tiết: thường dùng -er / -est  |  2 âm tiết tận cùng -y: -ier / -iest  |  Nhiều tính từ 2 âm tiết và từ 3 âm tiết trở lên: more / most",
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
        "title": "1. Dạng sở hữu và đại từ phản thân",
        "description": "Their report có their đứng trước danh từ, còn theirs có thể thay cho cả cụm danh từ sở hữu. Học cách phân biệt hai dạng này và cách dùng đại từ phản thân như himself.",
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
            "explanation": "Đại từ phản thân dùng khi tân ngữ quy chiếu cùng đối tượng với chủ ngữ, hoặc để nhấn mạnh. By oneself thường nghĩa là một mình hoặc không cần giúp đỡ.",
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
        "description": "Những danh từ như information, advice và equipment thường không đếm trực tiếp bằng a/an hoặc dạng số nhiều trong các nghĩa đang học. Muốn đếm từng đơn vị, có thể dùng cụm như a piece of advice.",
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
        "description": "Many đi với danh từ đếm được số nhiều, còn much đi với danh từ không đếm được. Ta cũng phân biệt few/a few và little/a little để hiểu người nói muốn nhấn mạnh sự thiếu hụt hay lượng hiện có.",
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
            "explanation": "'Few' và 'little' mang hàm ý thiếu thốn; 'A few' và 'A little' nhấn mạnh có một số/một ít; có đủ hay không phụ thuộc ngữ cảnh.",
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
        "correctRule": "few/little = hầu như không có (negative); a few/a little = một vài/một ít (thường nhấn mạnh sự hiện diện, không nhất thiết đủ dùng).",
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
        "Tính từ cảm xúc -ed: mô tả đối tượng trải nghiệm cảm xúc (interested, excited, pleased)",
        "Tính từ cảm xúc -ing: mô tả người/vật/sự việc gây cảm xúc (interesting, exciting, pleasing)"
      ],
      "deepInsight": "Tìm chính xác thành phần cần bổ nghĩa. Với keep/make/find + O, xét mẫu bổ ngữ và nghĩa: keep it safe, make him work, find it easily. Không mặc định mọi chỗ sau tân ngữ đều là tính từ."
    },
    "detailedSections": [
      {
        "title": "1. Vị trí & Cấu trúc đặc biệt của Tính từ",
        "description": "Tính từ không chỉ đứng trước danh từ mà còn có thể mô tả trạng thái của tân ngữ, như keep the room clean. Học mẫu này và cách phân biệt tính từ cảm xúc dạng -ed/-ing.",
        "rules": [
          {
            "title": "Cấu trúc Keep / Make / Find + Tân ngữ + Tính từ",
            "formula": "keep / make / find / leave + Object + ADJECTIVE",
            "explanation": "Khi bổ ngữ mô tả trạng thái của tân ngữ trong mẫu này, dùng tính từ. Các động từ này cũng có mẫu khác, ví dụ find the file quickly (trạng từ bổ nghĩa hành động).",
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
            "explanation": "Trong các cặp tính từ cảm xúc, -ed mô tả người hoặc đối tượng trải nghiệm cảm xúc; -ing mô tả điều hoặc người gây cảm xúc. Ví dụ an interesting person và an interested person đều đúng nhưng khác nghĩa.",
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
        "description": "Thêm -ly không phải lúc nào cũng chỉ tạo ra trạng từ cùng nghĩa. Work hard là làm việc chăm chỉ, nhưng hardly work là hầu như không làm việc. Học bốn cặp hard/hardly, late/lately, near/nearly và high/highly.",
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
            "explanation": "Late chỉ sự muộn hoặc trễ; lately có nghĩa là gần đây và thường gặp với dạng hoàn thành, nhưng không phải dấu hiệu bắt buộc của một thì.",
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
        "description": "Trạng từ chỉ tần suất như usually thường đứng trước động từ thường, nhưng sau be hoặc trợ động từ đầu tiên. So sánh vị trí của chúng trong câu để chọn đúng chỗ đặt.",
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
        "Must / Have to: đều diễn đạt nghĩa vụ; khác biệt về nguồn nghĩa vụ chỉ là xu hướng, không phải quy tắc tuyệt đối.",
        "Should / Ought to / Had better: Lời khuyên, khuyến nghị",
        "Should have + V3: có thể chỉ việc đáng lẽ nên làm hoặc kỳ vọng về việc đã hoàn tất, tùy ngữ cảnh."
      ],
      "deepInsight": "Phân biệt modal + V, modal + be + tính từ/cụm danh từ, modal + be + V-ing (tiếp diễn), modal + be + V3 (bị động) và modal + have + V3 (hoàn thành). Có be không đồng nghĩa bị động."
    },
    "detailedSections": [
      {
        "title": "1. Cấu trúc Động từ khuyết thiếu trong Quá khứ",
        "description": "Should have + V3 thường nói về điều đáng lẽ nên làm, còn must have + V3 diễn đạt suy luận mạnh về quá khứ. Hai mẫu có dạng gần giống nhau nhưng khác mục đích giao tiếp.",
        "rules": [
          {
            "title": "Should have + V3/V-ed vs Must have + V3/V-ed",
            "formula": "should have + V3 (đáng lẽ nên làm)  |  must have + V3 (chắc hẳn đã xảy ra)",
            "explanation": "Should have + V3 thường diễn đạt lời nhận xét về việc đáng lẽ nên làm trong quá khứ. Must have + V3 là suy luận mạnh về một việc trong quá khứ dựa trên dấu hiệu hoặc thông tin đã biết.",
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
        "description": "Khi đọc nội quy, cần phân biệt việc bắt buộc làm, việc bị cấm và việc không bắt buộc. Must/have to diễn đạt nghĩa vụ, mustn't diễn đạt cấm đoán, còn don't have to nói rằng không cần làm.",
        "rules": [
          {
            "title": "Must và Have to: Hai cách diễn đạt nghĩa vụ",
            "formula": "must + V-inf  |  have/has to + V-inf",
            "explanation": "Must và have to đều có thể diễn đạt nghĩa vụ, kể cả quy định bên ngoài. Với nghĩa vụ tương lai, will have to là một lựa chọn phổ biến. Sau must dùng động từ nguyên mẫu. Must be + tính từ (must be ready) mô tả trạng thái; must be + V3 (must be signed) là bị động, chủ ngữ chịu tác động.",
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
            "explanation": "Mustn't nghĩa là không được phép làm; don't have to nghĩa là không bắt buộc làm. Ví dụ, một quy định cấm vào phòng và một thông báo không bắt buộc tham dự là hai tình huống khác nhau.",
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
        "description": "Dựa vào thông tin đang có, ta có thể suy luận mạnh rằng điều gì đúng (must), không thể đúng (can't), hoặc chỉ có khả năng xảy ra (may/might/could). Không gán tỷ lệ phần trăm cố định cho các từ này.",
        "rules": [
          {
            "title": "Must (suy luận mạnh là đúng) và Can't (suy luận mạnh là không thể đúng)",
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
            "title": "May / Might / Could (diễn đạt khả năng)",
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
        "Từ phủ định + trợ động từ + S + dạng động từ phù hợp (V sau do/modal, V3 sau have; be có thể tự đảo)",
        "Only when / Only after / Only by + Mệnh đề/Cụm từ + Trợ động từ + S + V-inf",
        "Under no circumstances / At no time + Trợ động từ + S + V",
        "Not only + Trợ động từ + S + V..., but also..."
      ],
      "deepInsight": "Với Never have I seen it, have lên trước I và seen vẫn là V3. Nếu chưa có trợ động từ ở thì đơn, dùng do/does/did khi thích hợp. Không mặc định động từ sau chủ ngữ luôn là V nguyên mẫu."
    },
    "detailedSections": [
      {
        "title": "1. Đảo ngữ với Trạng từ phủ định đứng đầu câu",
        "description": "Trong các mẫu đảo ngữ nhấn mạnh, khi never, rarely hoặc under no circumstances đứng đầu mệnh đề, trợ động từ đứng trước chủ ngữ. So sánh trật tự thông thường với trật tự đảo ngữ.",
        "rules": [
          {
            "title": "Trạng từ bán phủ định: Seldom, Rarely, Never, Hardly",
            "formula": "Seldom / Rarely / Never + do/does/did + S + V-inf  |  Seldom / Rarely / Never + has/have + S + V3",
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
        "description": "Only after hoặc only when có thể nhấn mạnh điều kiện hay thời điểm; khi đó đảo ngữ ở mệnh đề chính. So và neither cũng có thể dùng với trợ động từ để nói rằng một đối tượng khác cũng vậy hoặc cũng không.",
        "rules": [
          {
            "title": "Đảo ngữ với ONLY (Only after, Only when, Only by, Only if)",
            "formula": "Only after / Only when / Only by + Mệnh đề/Cụm từ, TRỢ ĐỘNG TỪ + S + dạng động từ phù hợp",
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
        "description": "Một số từ thường kết hợp với nhau trong những ngữ cảnh nhất định. Ví dụ, meet a deadline là kịp hạn, không phải gặp hạn chót. Học cả cụm và nghĩa để chọn động từ tự nhiên trong câu.",
        "rules": [
          {
            "title": "Cụm với deadline, demand, requirements, survey",
            "formula": "meet the deadline  |  satisfy demand  |  conduct a survey  |  address concerns",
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
        "description": "Học các cụm như conveniently located (ở vị trí thuận tiện) và in compliance with (tuân thủ). Chú ý nghĩa cả cụm thay vì dịch riêng từng từ.",
        "rules": [
          {
            "title": "Trạng từ + Tính từ thông dụng",
            "formula": "conveniently located  |  highly qualified  |  readily available  |  strictly prohibited",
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
            "formula": "in compliance with (tuân thủ)  |  on behalf of (thay mặt)  |  in accordance with (phù hợp với)",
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
        "description": "Phrasal verb gồm động từ kết hợp với tiểu từ, thường có nghĩa riêng. Ví dụ, call off là hủy và put off là hoãn. Học nghĩa theo tình huống công việc và lịch trình.",
        "rules": [
          {
            "title": "Các Cụm Động từ cốt lõi trong đề thi TOEIC",
            "formula": "call off (hủy)  |  put off (hoãn)  |  carry out (tiến hành)  |  set up (thiết lập)  |  turn down (từ chối)",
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
        "description": "Khi liệt kê các ý có cùng chức năng, hãy dùng các thành phần có dạng ngữ pháp tương ứng. Ví dụ, clear, concise, and persuasive gồm ba tính từ cùng mô tả một đối tượng.",
        "rules": [
          {
            "title": "Chuỗi liệt kê đồng dạng",
            "formula": "Noun, Noun, and NOUN  |  Adj, Adj, and ADJECTIVE  |  V-ing, V-ing, and V-ING",
            "explanation": "Trong bài liệt kê tính từ đang xét, chọn tính từ thứ ba để giữ chức năng tương ứng. Song hành không bắt buộc mọi thành phần có cùng từ loại trong mọi cấu trúc.",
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
        "description": "Both ... and, either ... or và neither ... nor nối hai thành phần tương ứng. Xác định hai phần được nối để chọn dạng từ hoặc cụm từ song hành.",
        "rules": [
          {
            "title": "Cặp liên từ tương quan chuẩn",
            "formula": "Both A and B  |  Not only A but also B  |  Either A or B  |  Neither A nor B",
            "explanation": "Hai thành phần A và B cần có chức năng tương ứng và được đặt cân đối quanh cặp liên từ.",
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
        "description": "Khi so sánh hai lựa chọn bằng prefer hoặc would rather, hãy nhìn dạng động từ ở cả hai vế: prefer doing X to doing Y hoặc would rather do X than do Y.",
        "rules": [
          {
            "title": "Prefer doing X to doing Y & Would rather do X than do Y",
            "formula": "prefer + V-ing + TO + V-ing  |  would rather + V-inf + THAN + V-inf",
            "explanation": "Trong hai mẫu đang học, prefer nối hai cụm V-ing bằng to; would rather nối hai động từ nguyên mẫu không to bằng than. Giữ hai lựa chọn tương ứng về cấu trúc.",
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
        shortTitleVi: "Tương lai (4 + dự định)",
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
        titleVi: "Suy luận theo ngữ cảnh và bẫy TOEIC",
        shortTitleVi: "Tổng hợp và bẫy TOEIC",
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
    titleVi: lesson.tagCode === "word_form" ? "Biến đổi dạng từ & Vận dụng tổng hợp" : "Mẹo, lỗi thường gặp & Vận dụng tổng hợp",
    shortTitleVi: lesson.tagCode === "word_form" ? "Biến đổi từ & Tổng hợp" : "Mẹo, Bẫy & Tổng hợp",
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
