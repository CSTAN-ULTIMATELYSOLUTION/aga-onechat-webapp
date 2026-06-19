import { createInitialEngineState, type EngineState } from "./engine";

const globalForOneChat = globalThis as typeof globalThis & {
  oneChatState?: EngineState;
};

export function getEngineState(): EngineState {
  if (!globalForOneChat.oneChatState) {
    globalForOneChat.oneChatState = createInitialEngineState();
  }

  return globalForOneChat.oneChatState;
}
