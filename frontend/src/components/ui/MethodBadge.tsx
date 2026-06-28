import { HttpMethod } from "@/lib/types";

const SHORT: Record<HttpMethod, string> = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DEL",
  HEAD: "HEAD",
  OPTIONS: "OPT",
};

export default function MethodBadge({
  method,
  size = "sm",
}: {
  method: HttpMethod;
  size?: "sm" | "md";
}) {
  return (
    <span
      data-method={method}
      className={`font-mono-pm font-bold shrink-0 ${
        size === "sm" ? "text-[11px]" : "text-[13px]"
      }`}
      style={{ minWidth: size === "sm" ? 36 : 44, display: "inline-block" }}
    >
      {SHORT[method]}
    </span>
  );
}
