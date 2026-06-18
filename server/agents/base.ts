import type { AgentContext } from "../types/audit.js";

export interface Agent<TInput, TOutput> {
  readonly name: string;
  readonly label: string;
  run(input: TInput, ctx: AgentContext): Promise<TOutput>;
}

export async function runAgent<TInput, TOutput>(
  agent: Agent<TInput, TOutput>,
  input: TInput,
  ctx: AgentContext
): Promise<TOutput> {
  ctx.onStepStart(agent.name);
  try {
    const result = await agent.run(input, ctx);
    ctx.onStepComplete(agent.name);
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown agent error";
    ctx.onStepFailed(agent.name, message);
    throw error;
  }
}
