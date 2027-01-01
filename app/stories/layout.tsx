import "../(site)/doodle.css";
import "./human.css";

export default function HumanLayout({ children }: { children: React.ReactNode }) {
  return <div className="mag human">{children}</div>;
}
