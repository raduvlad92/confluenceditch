import React from "react"
import { createRoot } from "react-dom/client"
import { ClerkProvider, SignIn, SignUp, UserButton, useAuth } from "@clerk/react"
import TakeoutApp from "../../web/src/components/takeout/TakeoutApp"
import { configureTransport } from "../../web/src/components/takeout/transport"
import "./style.css"

function App() {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  configureTransport(true, getToken)
  if (!isLoaded) return <p className="opening">Opening your workspace…</p>
  if (!isSignedIn) return (
    <main className="auth">
      <a className="homeLink" href="/"><img src="/folder.svg" alt="" width="42" height="38" />ConfluenceDitch</a>
      {location.pathname.startsWith("/sign-up")
        ? <SignUp routing="hash" signInUrl="/sign-in" forceRedirectUrl="/app" />
        : <SignIn routing="hash" signUpUrl="/sign-up" forceRedirectUrl="/app" />}
      <a className="privacy" href="/privacy">Privacy &amp; retention</a>
    </main>
  )
  return <><div className="account"><span>Your private workspace</span><UserButton /></div><TakeoutApp /></>
}

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={key} afterSignOutUrl="/">
      <App />
    </ClerkProvider>
  </React.StrictMode>
)
