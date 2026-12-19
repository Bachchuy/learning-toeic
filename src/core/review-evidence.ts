export type RecallEvidence = "typed-exact" | "typed-assisted" | "typed-miss" | "flashcard-self" | "flashcard-assisted";
export type ReviewRating = 1|2|3|4;
export function typedEvidence(exact:boolean,assisted:boolean,firstFailure:boolean):RecallEvidence{
  return firstFailure||!exact?"typed-miss":assisted?"typed-assisted":"typed-exact";
}
/** Conservative product policy: Hard means successful recall, not failure with help. */
export function allowedRecallRatings(evidence:unknown):readonly ReviewRating[]{
  switch(evidence){
    case "typed-exact":case "flashcard-self":return [1,2,3,4];
    case "typed-assisted":case "typed-miss":case "flashcard-assisted":return [1];
    default:return [];
  }
}
export function isRatingAllowed(evidence:unknown,rating:ReviewRating){return allowedRecallRatings(evidence).includes(rating);}
export function evidenceLabel(evidence:RecallEvidence){
  switch(evidence){
    case "typed-exact":return "Gõ đúng lượt đầu, không gợi ý";
    case "typed-assisted":return "Gõ đúng có trợ giúp";
    case "typed-miss":return "Chưa nhớ đúng ở lượt đầu";
    case "flashcard-self":return "Tự đánh giá sau khi nhớ nghĩa";
    case "flashcard-assisted":return "Đã xem gợi ý hoặc đổi cách kiểm tra";
  }
}
