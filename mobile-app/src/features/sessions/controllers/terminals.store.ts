import { createResourceStore } from '../../../common/controllers';
import { TerminalSummary } from '../../../common/types';

export const useTerminalsStore = createResourceStore<TerminalSummary>();
