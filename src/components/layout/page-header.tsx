interface PageHeaderProps {
  title: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <div
      className="flex items-center justify-between px-8 py-5"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <h1 className="text-lg font-semibold" style={{ color: "var(--fg)" }}>
        {title}
      </h1>
      {action && <div>{action}</div>}
    </div>
  );
}
