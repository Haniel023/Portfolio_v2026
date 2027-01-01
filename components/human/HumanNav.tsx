import Link from "next/link";
import JethDevLogo from "@/components/JethDevLogo";

export default function HumanNav({ back }: { back?: boolean }) {
  return (
    <nav className="human-nav" aria-label="Stories">
      <Link href="/" aria-label="Jeth.Dev home">
        <JethDevLogo size="sm" />
      </Link>
      {back ? <Link href="/stories">All my stories</Link> : <Link href="/">Back to my scrapbook</Link>}
    </nav>
  );
}
