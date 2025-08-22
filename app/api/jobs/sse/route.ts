import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const jobId = searchParams.get("jobId")

  if (!jobId) {
    return new Response("Job ID is required", { status: 400 })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      let statusIndex = 0
      const statuses = [
        { status: "pending", message: "Job queued for processing" },
        { status: "running", message: "Processing entities and attributes" },
        { status: "running", message: "Analyzing data patterns" },
        { status: "running", message: "Generating results" },
        { status: "completed", message: "Job completed successfully" },
      ]

      const sendUpdate = () => {
        if (statusIndex < statuses.length) {
          const update = {
            jobId: Number.parseInt(jobId),
            ...statuses[statusIndex],
            timestamp: new Date().toISOString(),
            progress: Math.round(((statusIndex + 1) / statuses.length) * 100),
          }

          const data = `data: ${JSON.stringify(update)}\n\n`
          controller.enqueue(encoder.encode(data))

          statusIndex++

          if (statusIndex < statuses.length) {
            setTimeout(sendUpdate, 2000) // Send update every 2 seconds
          } else {
            controller.close()
          }
        }
      }

      // Send initial update immediately
      sendUpdate()
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  })
}
