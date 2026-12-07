import { Badge, PageHeader, Panel } from "@/components/ui";
import { useT } from "@/i18n";

interface Props {
  title: string;
  owner: string; // GitHub handle(s)
  todo: string[];
}

/** Marks a screen that a team member will build. Delete this once the screen is real. */
export function Placeholder({ title, owner, todo }: Props) {
  const t = useT();
  return (
    <div className="mx-auto max-w-xl py-8">
      <PageHeader title={title} subtitle={<Badge tone="muted">{`${t("comingSoon")} · ${t("assignedTo")} ${owner}`}</Badge>} />
      <Panel>
        <ul className="list-disc space-y-2 ps-6 text-lg">
          {todo.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
