export function PageFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-5 min-[801px]:px-7 min-[801px]:py-6">
      <h1 className="text-2xl font-semibold text-white">{title}</h1>
      <div className="mt-5">{children}</div>
    </div>
  );
}
