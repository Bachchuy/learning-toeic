import {getOptionalUser} from "@/shared/auth";
import {LearnAccountScope} from "@/features/learn/components/learn-account-scope";
export default async function LearnLayout({children}:{children:React.ReactNode}){
 const {user}=await getOptionalUser();
 return <LearnAccountScope userId={user?.id??null}>{children}</LearnAccountScope>;
}
