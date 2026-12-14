export const runtimeLabel=import.meta.env.VITE_RUNTIME_LABEL||'MERN demo';
export async function api(path,{method='GET',body}={}){
 const res=await fetch('/api'+path,{method,headers:body===undefined?undefined:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const data=await res.json().catch(()=>null);
 if(!res.ok||data===null)throw new Error(data?.error||'Could not reach Mandi Margin. Please retry.');
 return data;
}
