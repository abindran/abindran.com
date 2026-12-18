/**
 * One job of a GitHub Actions workflow, read as text.
 */
export interface WorkflowJob {
  readonly name: string;
  readonly text: string;
  readonly steps: readonly string[];
}

/**
 * Splits a workflow file into its jobs by indentation.
 *
 * @param workflow - The workflow YAML text.
 * @returns Each job's text and steps, keyed by job name, in file order.
 */
export function workflowJobs(workflow: string): Map<string, WorkflowJob> {
  const lines = workflow.split("\n");
  const start = lines.indexOf("jobs:");
  const jobs = new Map<string, WorkflowJob>();
  let name: string | null = null;
  let body: string[] = [];
  const flush = (): void => {
    if (name !== null) {
      const text = body.join("\n");
      const steps = text
        .split(/^ {6}- /m)
        .slice(1)
        .map((step) => `- ${step}`);
      jobs.set(name, { name, text, steps });
    }
  };
  for (const line of lines.slice(start + 1)) {
    const header = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(line);
    if (header !== null) {
      flush();
      name = header[1] ?? "";
      body = [];
    } else if (/^\S/.test(line)) {
      break;
    } else {
      body.push(line);
    }
  }
  flush();
  return jobs;
}

/**
 * Lists the single-line `run:` commands of a job, in order.
 *
 * @param job - A job from {@link workflowJobs}.
 * @returns The commands.
 */
export function runCommands(job: WorkflowJob | undefined): string[] {
  return [...(job?.text ?? "").matchAll(/^\s+(?:- )?run: (?!\|)(.+)$/gm)].map(
    (match) => (match[1] ?? "").trim(),
  );
}

/**
 * Finds the index of the first step whose text contains a fragment.
 *
 * @param job - A job from {@link workflowJobs}.
 * @param fragment - Text to look for.
 * @returns The step index, or `-1` when no step has it.
 */
export function stepIndex(
  job: WorkflowJob | undefined,
  fragment: string,
): number {
  return (job?.steps ?? []).findIndex((step) => step.includes(fragment));
}
