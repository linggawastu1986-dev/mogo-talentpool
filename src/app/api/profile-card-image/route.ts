import {NextRequest,NextResponse} from "next/server";

export const runtime="nodejs";
export const dynamic="force-dynamic";

const allowedHost=(host:string)=>{
 const h=host.toLowerCase();
 return h==="drive.google.com"||h==="docs.google.com"||
  h==="dropbox.com"||h.endsWith(".dropbox.com")||
  h==="dropboxusercontent.com"||h.endsWith(".dropboxusercontent.com")||
  h==="googleusercontent.com"||h.endsWith(".googleusercontent.com")||
  h==="hirqtwapdbosdkklrhsd.supabase.co"||
  h==="media.licdn.com"||h==="media-exp1.licdn.com"||h==="media-exp2.licdn.com"||h==="media-exp3.licdn.com"||h==="media-exp4.licdn.com"||
  h==="res.cloudinary.com"||h==="images.unsplash.com";
};

export async function GET(request:NextRequest){
 const raw=request.nextUrl.searchParams.get("url");
 if(!raw)return NextResponse.json({error:"Missing image URL"},{status:400});
 let current:URL;
 try{current=new URL(raw)}catch{return NextResponse.json({error:"Invalid image URL"},{status:400})}
 if(current.protocol!=="https:"||!allowedHost(current.hostname))return NextResponse.json({error:"Image host is not allowed"},{status:403});
 try{
  let response:Response|undefined;
  for(let hop=0;hop<4;hop++){
   response=await fetch(current,{redirect:"manual",signal:AbortSignal.timeout(12000),headers:{"Accept":"image/avif,image/webp,image/png,image/jpeg,image/gif"}});
   if(response.status>=300&&response.status<400){
    const location=response.headers.get("location");
    if(!location)break;
    current=new URL(location,current);
    if(current.protocol!=="https:"||!allowedHost(current.hostname))return NextResponse.json({error:"Image redirect host is not allowed"},{status:403});
    continue;
   }
   break;
  }
  if(!response?.ok)return NextResponse.json({error:"Source image could not be fetched"},{status:502});
  const type=(response.headers.get("content-type")||"").split(";")[0].trim().toLowerCase();
  if(!["image/jpeg","image/png","image/webp","image/gif","image/avif"].includes(type))return NextResponse.json({error:"Source is not an image"},{status:415});
  const declared=Number(response.headers.get("content-length")||0);
  if(declared>8*1024*1024)return NextResponse.json({error:"Image is too large"},{status:413});
  const bytes=await response.arrayBuffer();
  if(bytes.byteLength>8*1024*1024)return NextResponse.json({error:"Image is too large"},{status:413});
  return new NextResponse(bytes,{status:200,headers:{"Content-Type":type,"Content-Length":String(bytes.byteLength),"Cache-Control":"public, max-age=3600, stale-while-revalidate=86400","X-Content-Type-Options":"nosniff","Access-Control-Allow-Origin":"*"}});
 }catch{
  return NextResponse.json({error:"Unable to load source image"},{status:502});
 }
}
