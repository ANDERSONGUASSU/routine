export type NotificationPlanItem = {
  /** Identifier for the plan item (e.g., 'task-1', 'routine-1') */
  id: string;
  /** The task or routine that the reminder refers to */
  entityId: string;
  /** The type of trigger: 'task' or 'routine' */
  type: 'task' | 'routine';
  /** The reminder offset in minutes before the reference time */
  offset: number;
  /** The type of reference: 'dueTime' (task dueTimeMin) or 'routineStart' */
  reference: 'dueTime' | 'routineStart' | 'routineEnd' | 'routineCompleted';
  /** The title to display in the notification */
  title: string;
  /** The body text to display in the notification */
  body: string;
  /** The channel ID to display the notification on */
  channelId: string;
  /** The channel name (human readable) */
  channelName: string;
  /** The scheduled timestamp (ms since epoch) */
  scheduledAt: number;
  repeatDaily?: boolean;
};
