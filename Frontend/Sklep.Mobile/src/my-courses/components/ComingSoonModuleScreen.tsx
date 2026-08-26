import { EmptyState } from '@/design/components/EmptyState';
import { Screen } from '@/design/components/Screen';

type ComingSoonModuleScreenProps = {
  title: string;
  icon: 'cloud-download-outline' | 'videocam-outline';
  emptyTitle: string;
  emptyDescription: string;
};

export function ComingSoonModuleScreen({
  title,
  icon,
  emptyTitle,
  emptyDescription,
}: ComingSoonModuleScreenProps) {
  return (
    <Screen title={title}>
      <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} />
    </Screen>
  );
}
