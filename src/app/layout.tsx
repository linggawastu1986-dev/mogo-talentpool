import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"MOGO — Move On. Game On.",description:"Temukan talent independen dan mulai kolaborasi yang bermakna.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}</body></html>}