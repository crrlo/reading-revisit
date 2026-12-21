import { cookies } from "next/headers";
import { Toast } from "./toast";

export async function Flash() {
  const value = (await cookies()).get("flash")?.value ?? null;
  return <Toast value={value} />;
}
