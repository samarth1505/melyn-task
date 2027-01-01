import { render, screen } from '@testing-library/react-native';

import { PriorityBadge } from '../PriorityBadge';

/** The badge's fill class, read from the rendered tree. */
const rendered = () => JSON.stringify(screen.toJSON());

describe('PriorityBadge', () => {
  it.each([
    ['event', 'bg-event-pill'],
    ['service', 'bg-service-pill'],
    ['general', 'bg-surface-muted'],
    ['emergency', 'bg-danger-badge'],
  ] as const)('wears the %s badge colours (%s) while active', async (category, fill) => {
    await render(<PriorityBadge category={category} expired={false} />);
    expect(screen.getByText('High priority')).toBeTruthy();
    expect(rendered()).toContain(fill);
  });

  it.each(['event', 'service', 'general'] as const)(
    'turns red like the emergency badge on an expired %s notice',
    async (category) => {
      await render(<PriorityBadge category={category} expired />);
      expect(rendered()).toContain('bg-danger-badge');
    },
  );
});
