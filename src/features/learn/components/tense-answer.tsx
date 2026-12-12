import {
  isFillBlankExercise,
  normalizeFillBlankAnswer,
  type LessonPracticeExercise,
} from "@/core/lessonExerciseUtils";
import { SEMANTIC_ROLES, type SemanticRole } from "@/core/lessonSemanticRoles";
import { HighlightedExample } from "./lesson-highlights-context";

// Public local practice only. A failed attempt retains a reasoning cue, never a solution.
const cues: Record<string, [string, SemanticRole[]]> = {
  "1": [
    "Nhiệm vụ lặp lại ở hiện tại. Người làm là một giám đốc hay nhiều người?",
    ["verb"],
  ],
  "2": [
    "Ông ấy vẫn giữ chức. Việc công ty mở cửa là điểm đầu hay điểm cuối?",
    ["auxiliary", "participle"],
  ],
  "3": [
    "Kho đã trống khi xe tới. Cần một kết quả đã xong trước mốc ấy, không phải việc còn đang làm.",
    ["auxiliary", "adverb", "participle"],
  ],
  "4": [
    "Bài nói mới được một nửa. Hãy đặt sự cố vào giữa bài nói.",
    ["auxiliary", "ing"],
  ],
  "5": [
    "Đây là một nếp cũ đã thay đổi. Phân biệt với việc đã quen làm gì đó.",
    ["fixedPhrase", "fixedPhrase", "verb"],
  ],
  "6": [
    "Một lời hứa đúng hạn vẫn hợp ngữ pháp. Đề yêu cầu đứng ở cuối tháng nhìn lại kết quả đã xong.",
    ["modal", "auxiliary", "participle"],
  ],
  "7": [
    "Vế cần điền đặt mốc phê duyệt. Kiểm tra dạng hiện tại và chủ ngữ số ít.",
    ["verb"],
  ],
  x1: [
    "Hội nghị đang diễn ra. Cần cả trợ động từ theo chủ ngữ và dạng diễn tả hoạt động.",
    ["auxiliary", "ing"],
  ],
  x2: [
    "Người nói đếm những lần đã tham dự tính đến nay. Xét đội như một đơn vị.",
    ["auxiliary", "participle"],
  ],
  x3: [
    "Thứ tự đã rõ nhưng bài yêu cầu nhìn lại từ lúc mở công ty. Có thể nhấn kinh nghiệm hoặc quá trình.",
    ["auxiliary", "participle"],
  ],
  x4: [
    "Tưởng tượng đã đến thứ Sáu và đang nhìn lại. Kiểm tra trợ động từ và dạng phân từ.",
    ["modal", "auxiliary", "participle"],
  ],
  x5: [
    "Nước đang dâng là bằng chứng. Sau ô trống đã có động từ nguyên mẫu.",
    ["auxiliary", "fixedPhrase", "fixedPhrase"],
  ],
  x6: [
    "Chính sách nhận tác động. Hãy kiểm tra dạng bị động, thời điểm và số ít.",
    ["auxiliary", "participle"],
  ],
  x7: [
    "Đây là thói quen cũ đã thay đổi. Dùng cả hai từ gợi ý và kiểm tra dạng động từ cuối.",
    ["fixedPhrase", "fixedPhrase", "verb"],
  ],
  x8: [
    "Cả kho đã trống. Đặt trạng từ sau trợ động từ và kiểm tra dạng bất quy tắc của động từ chính.",
    ["auxiliary", "adverb", "participle"],
  ],
  x9: [
    "Sau cụm chỉ sự quen thuộc, cần một hoạt động làm bổ ngữ cho giới từ.",
    ["ing"],
  ],
  "worked-example": [
    "Hãng chủ động thông báo một kế hoạch sắp tới. Kiểm tra thể và thời điểm.",
    ["modal", "verb"],
  ],
};
function cue(id: string) {
  return cues[id.replace(/^tenses-(?:ex-)?/, "")];
}
// Indexes follow the published choices. Never show another option while retrying.
const whyWrong: Record<string, Partial<Record<number, string>>> = {
  "1": {
    0: "Động từ chưa hòa hợp với chủ ngữ số ít.",
    2: "Dạng này gợi một lịch tạm thời, còn đây là nhiệm vụ thường kỳ.",
    3: "Dạng quá khứ không diễn đạt lịch hiện hành.",
  },
  "2": {
    0: "Cách kể này đặt nhiệm kỳ vào quá khứ đã khép lại, trong khi ông vẫn tại chức.",
    1: "Dạng đơn nêu nghề nghiệp, chưa nối quãng giữ chức từ ngày mở công ty đến nay.",
    3: "Việc đang diễn ra chưa cho thấy cả khoảng năm năm tính đến nay.",
  },
  "3": {
    0: "Quá khứ đơn có thể kể theo trình tự. Đề muốn nhìn lại từ lúc xe tới và đánh dấu rõ việc đã xong trước đó.",
    2: "Mốc nhìn lại là lúc xe tới trong quá khứ, không phải hiện tại.",
    3: "Cách nói này đặt nhân viên giữa lúc rời đi, trong khi kho đã vắng người.",
  },
  "4": {
    0: "Cách kể trọn bài nói bỏ mất chi tiết bài mới được một nửa khi máy chiếu hỏng.",
    2: "Sự cố xảy ra trong quá khứ. Câu không mô tả lịch định kỳ.",
    3: "Mốc cần xét là đúng lúc máy chiếu hỏng trong quá khứ.",
  },
  "5": {
    1: "Lựa chọn này nói họ hiện đã quen làm bằng tay. Đề hỏi việc họ từng làm.",
    2: "Dạng này dễ gợi một công việc đang diễn ra. Đề muốn nêu rõ nếp cũ nay đã bỏ.",
    3: "Trong câu khẳng định này, động từ chỉ thói quen cũ cần mang dấu hiệu quá khứ.",
  },
  "6": {
    0: "Hiện tại đơn có thể nêu thời khóa biểu, nhưng đề cần góc nhìn từ cuối tháng về kết quả.",
    1: "Lời hứa hoàn thành đúng hạn vẫn tự nhiên. Đề đang yêu cầu nhìn lại từ hạn chót và nhấn việc đã hoàn tất.",
    3: "Một kế hoạch đã thu xếp chưa diễn đạt kết quả tính đến cuối tháng.",
  },
  "7": {
    1: "Đây là vế đặt mốc cho việc đặt hàng. Không cần lặp trợ động từ tương lai của vế chính.",
    2: "Việc duyệt ngân sách vẫn ở phía trước, không thuộc một câu chuyện đã qua.",
    3: "Đang xem xét phê duyệt chưa đồng nghĩa với đã có quyết định để đặt hàng.",
  },
  x2: {
    0: "Thói quen tham dự không diễn đạt số lần đã tham dự tính đến hôm nay.",
    1: "Đang tham gia khác với tổng số ba sự kiện đã tham gia.",
    3: "Dự đoán tương lai lệch với quãng từ tháng Một đến nay.",
  },
  x5: {
    1: "Sau trợ động từ hoàn thành cần phân từ, nhưng ngay sau ô trống đã có nguyên mẫu.",
    2: "Ghép với từ ngay sau ô sẽ tạo chuỗi động từ sai, lại không diễn đạt dự đoán từ nước đang dâng.",
    3: "Từ cuối của lựa chọn bị lặp với từ ngay sau ô.",
  },
  x9: {
    0: "Nguyên mẫu phù hợp khi kể một thói quen đã bỏ. Ở đây người lái xe đã quen đường.",
    1: "Đây không phải vị trí của động từ chia theo chủ ngữ số ít.",
    3: "Quãng một năm cho biết thời gian thích nghi. Sau giới từ này không dùng động từ chia quá khứ.",
  },
  "worked-example": {
    0: "Động từ đứng riêng chưa hòa hợp với chủ ngữ số ít.",
    2: "Dạng đã qua mâu thuẫn với kế hoạch sắp tới.",
    3: "Dạng bị động biến hãng thành bên được thông báo. Hãng mới là bên đưa ra thông báo.",
  },
};
export function tenseHint(id: string, choice?: number | null) {
  const reason =
    choice == null
      ? undefined
      : whyWrong[id.replace(/^tenses-(?:ex-)?/, "")]?.[choice];
  return reason ?? cue(id)?.[0] ?? "Xác định mốc thời gian rồi thử lại.";
}
export function TenseAnswer({
  exercise,
  typed,
}: {
  exercise: LessonPracticeExercise;
  typed?: string;
}) {
  const [left, right] = exercise.questionStem.split("_______");
  const answer = isFillBlankExercise(exercise)
    ? (exercise.acceptedAnswers.find(
        (a) => a === normalizeFillBlankAnswer(typed ?? "")
      ) ?? exercise.acceptedAnswers[0])
    : exercise.options[exercise.correctIndex].replace(/^[A-D][.)]\s*/, "");
  const before = answer.startsWith("'") ? left.trimEnd() : left;
  const text = before + answer + right;
  const roles: SemanticRole[] =
    answer === "had been working"
      ? ["auxiliary", "auxiliary", "ing"]
      : cue(exercise.id)[1];
  const spans = Array.from(answer.matchAll(/\S+/g), (match, i) => ({
    text: match[0],
    start: before.length + match.index,
    role: roles[i],
  }));
  return (
    <span data-tense-solution role="status">
      <span lang="en">
        <HighlightedExample text={text} semanticSpans={spans} />
      </span>
      <span className="mt-2 block text-xs text-text-secondary">
        {[...new Set(roles.map((r) => SEMANTIC_ROLES[r].label))].join(" · ")}
      </span>
    </span>
  );
}
