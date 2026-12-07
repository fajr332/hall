import Link from "next/link";
import { Icon, type IconName } from "@/components/layout/Icon";

type MessageCardProps = {
  windowTitle: string;
  title: string;
  text: string;
  action?: { href: string; label: string; icon?: IconName };
};

export function MessageCard({ windowTitle, title, text, action }: MessageCardProps) {
  return (
    <article className="problem-card">
      <div className="window-bar">
        <span>{windowTitle}</span>
        <span className="window-controls" aria-hidden="true"><i /><i /><i /></span>
      </div>
      <div className="problem-body">
        <h3>{title}</h3>
        <p className="problem-description">{text}</p>
      </div>
      {action && (
        <div className="problem-footer">
          <Link className="retro-button retro-sun" href={action.href}>
            {action.icon && <Icon name={action.icon} />}
            {action.label}
          </Link>
        </div>
      )}
    </article>
  );
}