import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { jobId: string } }) {
  try {
    const jobId = params.jobId

    const mockResults = [
      {
        id: 1,
        jobId: Number.parseInt(jobId),
        entityId: 1,
        name: "Sarah Chen",
        description: "CEO at TechFlow Solutions",
        aiTakeaways: "High-net-worth individual with strong decision-making authority and history of tech investments", // renamed from textField to aiTakeaways
        links: ["https://linkedin.com/in/sarahchen", "https://techflow.com/about/leadership"],
        attributes: [
          { attributeId: 1, name: "High Wealth", value: 1 },
          { attributeId: 2, name: "Decision Maker", value: 1 },
          { attributeId: 3, name: "Known Team", value: 1 },
          { attributeId: 4, name: "Previous Customer", value: 0 },
        ],
        total: 3,
      },
      {
        id: 2,
        jobId: Number.parseInt(jobId),
        entityId: 2,
        name: "Michael Rodriguez",
        description: "VP Sales at DataCorp",
        aiTakeaways: "Experienced sales leader with budget authority and interest in growth solutions", // renamed from textField to aiTakeaways
        links: ["https://linkedin.com/in/mrodriguez", "https://datacorp.com/team"],
        attributes: [
          { attributeId: 1, name: "High Wealth", value: 1 },
          { attributeId: 2, name: "Decision Maker", value: 1 },
          { attributeId: 3, name: "Known Team", value: 0 },
          { attributeId: 4, name: "Previous Customer", value: 1 },
        ],
        total: 3,
      },
      {
        id: 3,
        jobId: Number.parseInt(jobId),
        entityId: 3,
        name: "Jennifer Park",
        description: "Founder at StartupX",
        aiTakeaways: "Early-stage founder seeking scalable solutions with limited but growing budget", // renamed from textField to aiTakeaways
        links: ["https://linkedin.com/in/jenniferpark", "https://startupx.io"],
        attributes: [
          { attributeId: 1, name: "High Wealth", value: 0 },
          { attributeId: 2, name: "Decision Maker", value: 1 },
          { attributeId: 3, name: "Known Team", value: 1 },
          { attributeId: 4, name: "Previous Customer", value: 0 },
        ],
        total: 2,
      },
      {
        id: 4,
        jobId: Number.parseInt(jobId),
        entityId: 4,
        name: "David Thompson",
        description: "CTO at Enterprise Solutions",
        aiTakeaways: "Technical leader with procurement influence and focus on enterprise-grade solutions", // renamed from textField to aiTakeaways
        links: ["https://linkedin.com/in/davidthompson", "https://enterprise-solutions.com"],
        attributes: [
          { attributeId: 1, name: "High Wealth", value: 1 },
          { attributeId: 2, name: "Decision Maker", value: 0 },
          { attributeId: 3, name: "Known Team", value: 1 },
          { attributeId: 4, name: "Previous Customer", value: 1 },
        ],
        total: 3,
      },
      {
        id: 5,
        jobId: Number.parseInt(jobId),
        entityId: 5,
        name: "Lisa Wang",
        description: "Director of Operations at GrowthCo",
        aiTakeaways: "Operations leader evaluating efficiency tools with moderate decision-making authority", // renamed from textField to aiTakeaways
        links: ["https://linkedin.com/in/lisawang"],
        attributes: [
          { attributeId: 1, name: "High Wealth", value: 0 },
          { attributeId: 2, name: "Decision Maker", value: 0 },
          { attributeId: 3, name: "Known Team", value: 0 },
          { attributeId: 4, name: "Previous Customer", value: 0 },
        ],
        total: 0,
      },
    ]

    return NextResponse.json({
      success: true,
      results: mockResults,
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch job results" }, { status: 500 })
  }
}
