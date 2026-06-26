export function TmeIcon({
  id,
  className,
  viewBox,
}: {
  id: string;
  className?: string;
  viewBox?: string;
}) {
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true">
      <use href={`#${id}`} />
    </svg>
  );
}
