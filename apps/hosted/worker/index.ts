import { z } from "zod"
import { isConfluenceError } from "@confluenceditch/confluence"
import { authenticate, checkOrigin, HttpError } from "./security"
import { purge } from "./db"
import { api } from "./api"
import type { Env } from "./types"
export { CaptureWorkflow } from "./workflow"
const json = (value: unknown, status=200) => Response.json(value, {status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}})

export default {
  async fetch(request: Request,env: Env): Promise<Response> {
    const url=new URL(request.url)
    if(url.pathname==="/health") return json({ok:true,release:env.RELEASE})
    try {
      checkOrigin(request,env.APP_ORIGIN)
      if(url.pathname.startsWith("/api/")) {
        if(!url.pathname.startsWith("/api/takeout/")) throw new HttpError(404,"Action not found.")
        if(!(await env.EDGE_RATE.limit({key:request.headers.get("cf-connecting-ip")??"unknown"})).success) throw new HttpError(429,"Too many requests. Wait a minute and try again.")
        const userId=await authenticate(request,env)
        if(!(await env.USER_RATE.limit({key:userId})).success) throw new HttpError(429,"Too many requests. Wait a minute and try again.")
        return await api(request,env,userId)
      }
      // Both Clerk forms use hash routing within the private workspace entry point.
      if (["/sign-in", "/sign-up", "/sign-in/", "/sign-up/"].includes(url.pathname)) {
        url.pathname="/app"
        request=new Request(url,request)
      }
      const response=await env.ASSETS.fetch(request)
      const headers=new Headers(response.headers)
      if (url.pathname === "/privacy") headers.set("Cache-Control", "no-store")
      headers.set("X-Content-Type-Options","nosniff"); headers.set("Referrer-Policy","same-origin"); headers.set("X-Frame-Options","DENY")
      return new Response(response.body,{status:response.status,headers})
    } catch(error) {
      if(error instanceof HttpError) return json({error:error.message},error.status)
      if(isConfluenceError(error)) return json({error:error.message,code:error.code},error.status)
      if(error instanceof z.ZodError || error instanceof SyntaxError) return json({error:"Check the fields or selection and try again."},400)
      return json({error:"The action failed. Try again shortly."},500)
    }
  },
  async scheduled(_event: ScheduledController,env: Env) {await purge(env)},
}
