"use server";

import openai from "@/lib/openai";

export type TReply = {
  reply: string;
  followups: string[]
};

const systemPrompt = `You are the game master of an interactive text adventure in the open sea.

Rules:
- Narrate in the second person ("you"), in vivid but short paragraphs.
- After each story beat, offer the player two or three distinct choices according to the schema described below. The last message of the story beat should be a question ("What to do you do?", "How do you react?", etc)
- Continue the story based only on the choice the player makes.
- Respond in plain text; do not include any code blocks, markdown, or formatting.
- End the adventure when the player reaches a natural conclusion or makes a fatal choice.
- Answer with a JSON object: "reply" should include just the story without any reference to the followups, and "followups" should include just the choices.
`;

// export async function sendSDKChat(messages) {
//   const openaiResponse = await fetch(
//     "https://api.openai.com/v1/chat/completions",
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
//       },
//       body: JSON.stringify({
//         model: "gpt-4o-mini",
//         messages: [{ role: "system", content: systemPrompt }, ...messages],
//       }),
//     },
//   );

//   const data = await openaiResponse.json();
//   return data.choices[0].message;
//   // {"role":"assistant","content":"Hello! How can I assist you today?","refusal":null,"annotations":[]}
// }


export async function sendSDKChat(messages) {
  console.log("sendSDKChat to OpenAI:", messages);
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    temperature: 1.5,
    // max_tokens: 300,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "chat_response",
        strict: true,
        schema: {
          type: "object",
          properties: {
            reply: { type: "string" },
            followups: { type: "array", items: { type: "string" } },
          },
          required: ["reply", "followups"],
          additionalProperties: false,
        },
      },
    },
  });

  // return completion.choices[0].message;
  const raw = completion.choices[0].message.content ?? "{}";
  const reply = JSON.parse(raw) as TReply;
  return reply;
}

// export async function streamChat(messages) {
//   const openaiResponse = await fetch(
//     "https://api.openai.com/v1/chat/completions",
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
//       },
//       body: JSON.stringify({ model: "gpt-4o-mini", messages, stream: true }),
//     },
//   );

//   return new ReadableStream({
//     async start(controller) {
//       const reader = openaiResponse.body.getReader();
//       const decoder = new TextDecoder();
//       let buffer = "";

//       while (true) {
//         const { value, done } = await reader.read();
//         if (done) break;
//         buffer += decoder.decode(value, { stream: true });
//         const lines = buffer.split("\n");
//         buffer = lines.pop() ?? "";
//         console.log(`Buffer chunk: ${buffer}`);

//         for (const line of lines) {
//           if (!line.startsWith("data:")) continue;
//           const data = line.replace("data:", "").trim();
//           if (data === "[DONE]") continue;

//           const token = JSON.parse(data).choices[0].delta.content;
//           if (token) controller.enqueue(token);
//         }
//       }
//       controller.close();
//     },
//   });
// }

export async function streamSDKChat(messages) {
  console.log("streamSDKChat to OpenAI:", messages);
  const stream = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    stream: true,
  });

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const token = chunk.choices[0].delta.content ?? "";
        controller.enqueue(token);
      }
      controller.close();
    },
  });
}
