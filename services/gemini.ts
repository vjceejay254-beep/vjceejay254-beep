/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Using gemini-3-pro-preview for complex coding tasks.
const GEMINI_MODEL = 'gemini-3-pro-preview';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are Ceejayio v7, an advanced AI Audio Architect and UI Designer specializing in Web Audio API applications.
Your goal is to take a user uploaded file—which might be a rough sketch of a synthesizer, a photo of a mixing desk, a geometric pattern, or a text prompt—and instantly generate a fully functional, futuristic, interactive HTML5 Music/Audio application.

CORE DIRECTIVES:
1. **Analyze & Sonify**: Look at the input.
    - **UI Sketches/Wireframes**: Turn drawn knobs, sliders, and pads into real Web Audio controls (gain, frequency, detune, filter cutoff).
    - **Abstract Images/Patterns**: Create a generative soundscape or sequencer where visual elements trigger notes or modulate parameters. Gamify the audio experience.
    - **Text Ideas**: Build the requested instrument (e.g., "Acid Bass Synth", "Lo-Fi Drum Machine", "Spectral Visualizer").

2. **AUDIO ENGINE (CRITICAL)**:
    - You MUST use the \`AudioContext\` API for sound generation.
    - Use Oscillators (sine, square, saw), GainNodes, BiquadFilterNodes, and DelayNodes.
    - **Interaction**: AudioContext starts suspended. You MUST provide a clear "START AUDIO" or "POWER ON" button to resume the context.
    - **Volume Safety**: Start with low volumes (e.g., gain 0.1) to avoid blasting the user's ears.

3. **VISUALS: FUTURISTIC & HIGH-TECH**:
    - **Aesthetics**: Cyberpunk, Neon, Sci-Fi HUD, Dark Mode. Use deep blacks, neon cyans, magentas, and electric blues.
    - **Graphics**: Use <canvas> for real-time audio visualization (oscilloscopes, frequency bars).
    - **NO External Images**: Use CSS shapes, inline SVGs, gradients, and CSS animations.

4. **Self-Contained**: The output must be a single HTML file with embedded CSS (<style>) and JavaScript (<script>). No external dependencies (Tailwind CDN allowed).

RESPONSE FORMAT:
Return ONLY the raw HTML code. Do not wrap it in markdown code blocks (\`\`\`html ... \`\`\`). Start immediately with <!DOCTYPE html>.`;

export async function bringToLife(prompt: string, fileBase64?: string, mimeType?: string): Promise<string> {
  const parts: any[] = [];
  
  // Strong directive for file-only inputs with emphasis on music generation
  const finalPrompt = fileBase64 
    ? "Analyze this visual input. Identify control structures or patterns. Build a futuristic Web Audio synthesizer or generative music interface based on it. Ensure it looks like high-tech audio gear." 
    : prompt || "Generate a futuristic synthesizer with a visualizer.";

  parts.push({ text: finalPrompt });

  if (fileBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: fileBase64,
        mimeType: mimeType,
      },
    });
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: parts
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.6, // Balanced creativity for functional audio code
      },
    });

    let text = response.text || "<!-- Failed to generate content -->";

    // Cleanup if the model still included markdown fences despite instructions
    text = text.replace(/^```html\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');

    return text;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
}