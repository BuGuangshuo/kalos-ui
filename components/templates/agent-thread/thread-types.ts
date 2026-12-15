export type ThreadEntry = {
  id: string;
  role: "user" | "agent";
  text: string;
  attachments?: string[];
  answerTo?: string;
  status?: "queued" | "sent" | "stopped";
};

export type ConversationProps = {
  mode: string;
  entries: ThreadEntry[];
  streaming: boolean;
  stopped?: boolean;
  online?: boolean;
  onStoryState: (canDecide: boolean, writing: boolean, queueAsked: boolean) => void;
  onOpenTask: (id: string) => void;
  onOpenArtifact: (name: string) => void;
  onShowDecision: (id: string) => void;
  onNewChat: () => void;
  onOpenInbox: () => void;
  onOpenTasks?: () => void;
};
