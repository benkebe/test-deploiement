import type { Metadata } from "next";
import { ClientApp } from "./ClientApp";

export const metadata: Metadata = {
  title: "Service Queue",
  description: "A client-only React queue with mock service behavior.",
};

export default function Home() {
  return <ClientApp />;
}
