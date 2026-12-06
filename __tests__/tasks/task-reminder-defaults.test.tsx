import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import type { DataLayer } from '../../src/data/data-layer';
import { useTaskEditorForm } from '../../src/features/tasks/hooks/useTaskEditorForm';

describe('useTaskEditorForm reminder defaults', () => {
  it('uses persisted default offsets for a new task', async () => {
    const layer = {
      repositories: {
        notificationPreferences: {
          get: jest.fn(async () => ({ defaultOffsets: [5, 15] })),
        },
      },
    } as unknown as DataLayer;
    const holder: { offsets: number[] | null } = { offsets: null };
    function Probe() {
      const { form } = useTaskEditorForm(null, layer);
      holder.offsets = form.reminderOffsets;
      return null;
    }

    await act(async () => {
      ReactTestRenderer.create(<Probe />);
    });

    expect(holder.offsets).toEqual([5, 15]);
  });
});
