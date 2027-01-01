export function PageFrame({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="px-5 py-6 lg:px-7">
      <h1 className="text-2xl font-semibold text-white">{title}</h1>
      <div className="mt-5">{children}</div>
    </div>
  );
}
