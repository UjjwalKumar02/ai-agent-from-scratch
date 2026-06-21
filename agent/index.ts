import { streamGeminiResponse } from "../ai/utils/generateStreamResponse";
import { getWeather } from "../tools/getWeather";

type ContextType = Array<{
  role: "user" | "model";
  parts: Array<any>;
}>;

type ToolResults = {
  role: "user";
  parts: Array<{
    functionResponse: {
      name: string;
      response: Record<string, any>;
      id: string;
    };
  }>;
};

const context: ContextType = [
  {
    role: "user",
    parts: [
      {
        text: "Who are you and what is the current weather in Delhi and in Bangalore? Please do tool calls sequentially.",
      },
    ],
  },
];

let hasMoreToolCalls = true;
let finalAnswer = "";

while (hasMoreToolCalls) {
  let streamResponse = await streamGeminiResponse(context);

  let toolCalls = streamResponse.filter((c) => c.type === "toolCall");
  const toolResults: ToolResults[] = [];

  // Add model parts to the context
  const modelParts: any[] = [];

  streamResponse.forEach((block) => {
    if (block.type === "text") {
      modelParts.push({ text: block.text });
    } else if (block.type === "toolCall") {
      modelParts.push({
        functionCall: {
          name: block.name,
          args: block.arguments,
          id: block.id,
        },
      });
    }
  });

  if (modelParts.length > 0) {
    context.push({
      role: "model",
      parts: modelParts,
    });
  }

  console.log("\n Tool calls asked by the llm: \n", JSON.stringify(toolCalls));

  // If ai ask for tool calls
  if (toolCalls.length > 0) {
    // Do the  tool call and add the result to the context
    for (const toolCall of toolCalls) {
      if (toolCall.name === "get_weather") {
        let res = await getWeather({
          city: toolCall.arguments.city,
        });

        toolResults.push({
          role: "user",
          parts: [
            {
              functionResponse: {
                name: toolCall.name,
                response: { response: res },
                id: toolCall.id,
              },
            },
          ],
        });
      }
    }
  }

  context.push(...toolResults);

  const textMessages = streamResponse.filter((r) => r.type === "text");
  finalAnswer += textMessages.map((r) => r.type === "text" && r.text).join("");

  console.log("\n Context untill this iteration: \n", JSON.stringify(context));
  console.log(
    "\n Tool results untill this iteration: \n",
    JSON.stringify(toolResults),
  );

  hasMoreToolCalls = toolCalls.length > 0;
}

console.log(finalAnswer);
