import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
    subsets: ["latin", "vietnamese"],
    variable: "--font-manrope",
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin", "vietnamese"],
    variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
    title: "LMS AI Agent Demo",
    description: "SaaS LMS UI/UX demo for AI agent presentation",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="vi" suppressHydrationWarning>
            <body className={`${manrope.variable} ${spaceGrotesk.variable} antialiased`}>{children}</body>
        </html>
    );
}
