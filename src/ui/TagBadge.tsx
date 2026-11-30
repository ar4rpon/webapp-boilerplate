import { useView, type ViewRef, view } from 'react-fate';
import type { Tag } from '../fate/server.ts';
import { Badge } from './Badge.tsx';

export const TagView = view<Tag>()({
  description: true,
  id: true,
  name: true,
});

export default function TagBadge({ tag: tagRef }: { tag: ViewRef<'Tag'> }) {
  const tag = useView(TagView, tagRef);

  if (!tag) {
    return null;
  }

  return (
    <Badge className="bg-secondary/70 text-secondary-foreground" variant="secondary">
      #{tag.name}
    </Badge>
  );
}
