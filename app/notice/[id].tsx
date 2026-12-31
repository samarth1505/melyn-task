import { useLocalSearchParams } from 'expo-router';

import { NoticeDetailScreen } from '@/features/notices/detail/NoticeDetailScreen';

export default function NoticeDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <NoticeDetailScreen id={id} />;
}
