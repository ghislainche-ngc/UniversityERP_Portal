import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    console.log('Test endpoint - Starting request')
    const body = await request.json()
    console.log('Test endpoint - Request body:', JSON.stringify(body, null, 2))
    
    // Simple test without database operations
    return NextResponse.json({
      success: true,
      message: 'Test endpoint working',
      received_data: body
    })
  } catch (error) {
    console.error('Test endpoint error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}