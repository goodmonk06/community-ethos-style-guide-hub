/**
 * LLM adapter interface for AI-powered text rewriting
 */

export interface RewriteRequest {
  text: string
  context: string
  tone?: string
  maxLength?: number
}

export interface RewriteResponse {
  rewrittenText: string
  explanation?: string
  confidence?: number
}

export interface ILLMAdapter {
  rewrite(request: RewriteRequest): Promise<RewriteResponse>
  isAvailable(): boolean
}

/**
 * Mock LLM adapter (returns simple suggestions)
 */
export class MockLLMAdapter implements ILLMAdapter {
  isAvailable(): boolean {
    return true
  }

  async rewrite(request: RewriteRequest): Promise<RewriteResponse> {
    // Simple mock implementation
    return {
      rewrittenText: request.text,
      explanation: 'This is a mock response. Configure an LLM provider for real rewrites.',
      confidence: 0.5,
    }
  }
}

/**
 * OpenAI adapter (stub - would integrate with OpenAI API)
 */
export class OpenAIAdapter implements ILLMAdapter {
  constructor(private apiKey: string) {}

  isAvailable(): boolean {
    return !!this.apiKey
  }

  async rewrite(request: RewriteRequest): Promise<RewriteResponse> {
    if (!this.isAvailable()) {
      throw new Error('OpenAI API key not configured')
    }

    // In production, this would call the OpenAI API
    // For now, return mock response
    return {
      rewrittenText: request.text,
      explanation: 'OpenAI integration placeholder',
      confidence: 0.8,
    }
  }
}

// Default LLM adapter
export const llmAdapter: ILLMAdapter = process.env.OPENAI_API_KEY
  ? new OpenAIAdapter(process.env.OPENAI_API_KEY)
  : new MockLLMAdapter()
