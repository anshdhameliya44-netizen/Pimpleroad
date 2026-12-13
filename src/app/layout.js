import "./globals.css";

export const metadata = {
  title:
    "PIMPLEROAD — Sell Templates, Courses, eBooks, Planners & Design Assets",
  description:
    "Launch a customizable storefront for templates and spreadsheets, online courses and workshops, eBooks and guides, planners and printables, and design presets. Built by Ansh Dhameliya.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#0a0a0a] text-zinc-100 antialiased min-h-screen selection:bg-emerald-500 selection:text-zinc-950">
        {children}
      </body>
    </html>
  );
}