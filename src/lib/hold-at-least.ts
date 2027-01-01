export async function holdAtLeast<Result>(
  task: Promise<Result>,
  durationMs: number,
): Promise<Result> {
  await Promise.allSettled([task, wait(durationMs)])
  return task
}

async function wait(durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, durationMs)
  })
}
