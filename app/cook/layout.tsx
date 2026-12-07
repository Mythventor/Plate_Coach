import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cook With What I Have" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
