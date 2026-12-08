import { redirect } from "next/navigation";

export const instant = false;

export default function Espace() {
  redirect("/espace/tresorerie");
}
