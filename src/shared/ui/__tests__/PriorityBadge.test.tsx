import { render, screen } from '@testing-library/react-native';

import { PriorityBadge } from '../PriorityBadge';

/** The badge's fill class, read from the rendered tree. */
const rendered = () => JSON.stringify(screen.toJSON());

describe('PriorityBadge', () => {
  it.each(['event', 'service', 'general'] as const)(
    'wears the neutral (general) badge on an active %s notice',
    async (category) => {
      await render(<PriorityBadge category={category} expired={false} />);
      expect(screen.getByText('High priority')).toBeTruthy();
      expect(rendered()).toContain('bg-surface-muted');
    },
  );

  it('is red on an active emergency notice', async () => {
    await render(<PriorityBadge category="emergency" expired={false} />);
    expect(rendered()).toContain('bg-danger-badge');
  });

  it.each(['event', 'service', 'emergency', 'general'] as const)(
    'looks like the Expired label on an expired %s notice',
    async (category) => {
      await render(<PriorityBadge category={category} expired />);
      expect(rendered()).toContain('bg-expired-label');
    },
  );
});
