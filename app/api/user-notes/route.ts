export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const entityId = searchParams.get("entityId")

  if (!entityId) {
    return Response.json({ success: false, error: "Entity ID required" }, { status: 400 })
  }

  // Mock response - in real app, this would query the database
  const mockNote = `User note for entity ${entityId}`

  return Response.json({
    success: true,
    note: Math.random() > 0.5 ? mockNote : "", // Simulate some entities having notes
  })
}

export async function POST(request: Request) {
  const { entityId, note } = await request.json()

  if (!entityId) {
    return Response.json({ success: false, error: "Entity ID required" }, { status: 400 })
  }

  // Mock response - in real app, this would save to database
  console.log(`[v0] Saving note for entity ${entityId}:`, note)

  return Response.json({ success: true })
}
