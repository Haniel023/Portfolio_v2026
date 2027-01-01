import Link from "next/link";
import JethDevLogo from "@/components/JethDevLogo";

export default function HumanNav({ back }: { back?: boolean }) {
  return (
    <nav className="human-nav" aria-label="My human side">
      <Link href="/" aria-label="Jeth.Dev home">
        <JethDevLogo size="sm" />
      </Link>
      {back ? <Link href="/human-side">All of my human side</Link> : <Link href="/">Back to my work</Link>}
    </nav>
  );
}
