"use client";
import {LearnProgressScope,learnProgressStorageKey} from "../lib/learn-progress-storage";
export function LearnAccountScope({userId,children}:{userId:string|null;children:React.ReactNode}){
 const key=learnProgressStorageKey(userId);
 return <LearnProgressScope.Provider key={key} value={key}>{children}</LearnProgressScope.Provider>;
}
