import { redirect } from "next/navigation";
import { visuals } from "@/lib/visuals";

export default function VisualsPage() {
  redirect(visuals[0].href);
}
