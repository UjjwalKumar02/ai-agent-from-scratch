import { Type, type ContentListUnion } from "@google/genai";
import { GEMINI_MODEL, geminiClient } from "../client/gemini.client";

interface TextBlock {
  thoughtSignature: string;
  text: string;
  type: "text" | "function_call";
}

interface ToolCallBlock {
  type: "toolCall";
  id: string;
  name: string;
  arguments: Record<string, any>;
  thoughtSignature?: string;
}

type StreamingResponse = (TextBlock | ToolCallBlock)[];

export async function streamGeminiResponse(
  contents: ContentListUnion,
): Promise<StreamingResponse> {
  const googleStream = await geminiClient.models.generateContentStream({
    model: GEMINI_MODEL,
    contents: contents,
    config: {
      tools: [
        {
          functionDeclarations: [
            {
              name: "get_weather",
              description: "Gets the weather for the input city",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  city: {
                    type: Type.STRING,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  });

  const Reply: StreamingResponse = [];
  let currentBlock: TextBlock | ToolCallBlock | null = null;

  // For every chunk of a response stream
  for await (const chunk of googleStream) {
    const candidate = chunk.candidates?.[0];

    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.thought === true) {
          console.log("Thinking : ", part.text);
        }

        // If it is not thinking and If it does not ask for function call
        else if (!part.functionCall) {
          if (!currentBlock) {
            currentBlock = { type: "text", text: "", thoughtSignature: "" };
            Reply.push(currentBlock);
          } else if (currentBlock) {
            currentBlock.text += part.text;
            if (part.thoughtSignature) {
              currentBlock.thoughtSignature = part.thoughtSignature;
            }
          }
        }

        // If it ask for function call
        else if (part.functionCall) {
          // Function call stops the current stream
          if (currentBlock) {
            currentBlock = null;
          }

          // Add tool call to Reply
          const toolCall: ToolCallBlock = {
            type: "toolCall",
            id: part.functionCall.id ?? "",
            name: part.functionCall.name ?? "",
            arguments: (part.functionCall.args as Record<string, any>) ?? {},
            ...(part.thoughtSignature && {
              thoughtSignature: part.thoughtSignature,
            }),
          };

          Reply.push(toolCall);
        }
      }
    }
  }

  console.log("\n Reply from the llm: \n", Reply);
  return Reply;
}
