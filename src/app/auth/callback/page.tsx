import {Suspense} from "react";
import AuthCallbackClient from "./client";
export default function AuthCallbackPage(){return <Suspense fallback={<main className="wrap directory"><p>Memverifikasi akun MOGO...</p></main>}><AuthCallbackClient/></Suspense>}
